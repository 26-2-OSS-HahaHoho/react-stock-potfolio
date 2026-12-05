import { createContext, useContext, useEffect, useRef, useState } from "react";
import { fetchPrice } from "../api";
import { stockAssets, stockList } from "../data";
import { percentDifference } from "../utils";

const CryptoContext = createContext({
  assets: [],
  crypto: [],
  loading: false,
  error: "",
});

// 저장 키 (예전 코인 기록 'assets'와 섞이지 않게 새 이름 사용)
const STORAGE_KEY = "stockAssets";

// ms만큼 기다리기 (API 호출 간격용)
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function CryptoContextProvider({ children }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [crypto, setCrypto] = useState([]); // 종목 목록 + 현재가
  const [assets, setAssets] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const started = useRef(false);

  // 대표 종목 현재가를 하나씩 불러오기
  async function loadStocks() {
    const result = [];
    for (const stock of stockList) {
      try {
        const data = await fetchPrice(stock.id);
        result.push({ ...stock, price: data.price, rate: data.rate, marketCap: data.marketCap });
      } catch (err) {
        // 실패하면 가격 0으로 두고 경고 메시지 저장
        result.push({ ...stock, price: 0, rate: 0 });
        setError("현재가를 불러오지 못했어요. 매수가 기준으로 표시합니다.");
      }
      await wait(500); // 호출 제한 때문에 간격 두기
    }
    return result;
  }

  function mapAssets(assets, result) {
    return assets.map((asset) => {
      const stock = result.find((s) => s.id === asset.id);
      // 현재가를 못 불러왔으면 매수가로 계산
      const nowPrice = stock && stock.price > 0 ? stock.price : asset.price;
      return {
        ...asset,
        grow: asset.price < nowPrice,
        growPercent: percentDifference(nowPrice, asset.price),
        totalAmount: asset.amount * nowPrice,
        totalProfit: asset.amount * nowPrice - asset.amount * asset.price,
        name: stock ? stock.name : asset.id,
        currentPrice: nowPrice,
      };
    });
  }

  useEffect(() => {
    // 개발 모드(StrictMode)에서 두 번 실행되는 것 방지
    if (started.current) return;
    started.current = true;

    async function preload() {
      setLoading(true);
      const result = await loadStocks();

      // 저장된 기록이 있으면 그걸 쓰고, 없으면 기본 데이터 사용
      const saved = localStorage.getItem(STORAGE_KEY);
      const assets = saved ? JSON.parse(saved) : stockAssets;

      setAssets(mapAssets(assets, result));
      setCrypto(result);
      setLoaded(true);
      setLoading(false);
    }
    preload();
  }, []);

  // assets가 바뀔 때마다 localStorage에 저장
  useEffect(() => {
    // 처음 불러오기 전에는 저장하지 않음 (빈 배열로 덮어쓰기 방지)
    if (!loaded) return;

    // 계산된 값은 빼고 입력한 값만 저장
    const list = assets.map((a) => ({
      id: a.id,
      amount: a.amount,
      price: a.price,
      date: a.date,
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }, [assets, loaded]);

  function addAsset(newAsset) {
    setAssets((prev) => mapAssets([...prev, newAsset], crypto));
  }

  // index번째 자산 삭제
  function removeAsset(index) {
    setAssets((prev) => prev.filter((a, i) => i !== index));
  }

  return (
    <CryptoContext.Provider
      value={{ loading, error, crypto, assets, addAsset, removeAsset }}
    >
      {children}
    </CryptoContext.Provider>
  );
}

export default CryptoContext;

export function useCrypto() {
  return useContext(CryptoContext);
}
