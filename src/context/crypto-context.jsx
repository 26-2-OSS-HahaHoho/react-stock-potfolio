import { createContext, useContext, useEffect, useRef, useState } from "react";
import { fetchPrice } from "../api";
import { MARKET_ID, stockAssets, stockList } from "../data";
import { percentDifference } from "../utils";

const CryptoContext = createContext({
  assets: [],
  crypto: [],
  loading: false,
  refreshing: false,
  error: "",
});

// 저장 키 (예전 코인 기록 'assets'와 섞이지 않게 새 이름 사용)
const STORAGE_KEY = "stockAssets";
// 마지막으로 불러온 가격 저장 키
const PRICE_KEY = "stockPrices";

// ms만큼 기다리기 (API 호출 간격용)
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function CryptoContextProvider({ children }) {
  const loading = false; // 로딩 화면은 안 씀 (AppLayout이 쓰는 값이라 남겨둠)
  const [refreshing, setRefreshing] = useState(false); // 가격 새로 불러오는 중
  const [error, setError] = useState("");
  const [crypto, setCrypto] = useState([]); // 종목 목록 + 현재가
  const [assets, setAssets] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const started = useRef(false);

  // 한 종목 현재가 불러오기 (실패하면 1.5초 쉬고 한 번 더 시도)
  async function getStock(stock) {
    for (let i = 0; i < 2; i++) {
      try {
        const data = await fetchPrice(stock.id);
        return {
          ...stock,
          price: data.price,
          rate: data.rate,
          marketCap: data.marketCap,
        };
      } catch (err) {
        await wait(1500);
      }
    }
    // 두 번 다 실패하면 null (저장된 가격을 그대로 씀)
    setError(
      "일부 종목의 현재가를 불러오지 못했어요. 마지막으로 불러온 가격으로 표시합니다.",
    );
    return null;
  }

  function mapAssets(assets, result) {
    return assets.map((asset) => {
      const stock = result.find((s) => s.id === asset.id);
      // 현재가를 못 불러왔으면 매수가로 계산
      const nowPrice = stock && stock.price > 0 ? stock.price : asset.price;
      return {
        ...asset,
        grow: asset.price < nowPrice,
        // 매수가가 0이면 나눌 수 없으니 0%로 표시
        growPercent: asset.price > 0 ? percentDifference(nowPrice, asset.price) : 0,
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
      // 저장된 매수 기록 (없으면 기본 데이터)
      const saved = localStorage.getItem(STORAGE_KEY);
      const assets = saved ? JSON.parse(saved) : stockAssets;

      // 저장해 둔 가격 (없으면 0)
      const prices = JSON.parse(localStorage.getItem(PRICE_KEY) || "{}");
      let list = stockList.map((s) =>
        prices[s.id] ? { ...s, ...prices[s.id] } : { ...s, price: 0, rate: 0 },
      );

      // 1) 저장된 가격으로 화면 바로 보여주기 (로딩 화면 없음)
      setAssets(mapAssets(assets, list));
      setCrypto(list);
      setLoaded(true);
      setRefreshing(true);

      // 2) 보유 종목 + KODEX 200 먼저, 나머지는 그 뒤에 새 가격 불러오기
      const firstIds = [...assets.map((a) => a.id), MARKET_ID];
      const first = stockList.filter((s) => firstIds.includes(s.id));
      const rest = stockList.filter((s) => !firstIds.includes(s.id));

      for (const stock of [...first, ...rest]) {
        const data = await getStock(stock);
        if (data) {
          // 새 가격으로 목록 바꾸고 손익 다시 계산
          list = list.map((s) => (s.id === data.id ? data : s));
          setCrypto(list);
          setAssets((prev) => mapAssets(prev, list));

          // 다음에 들어올 때 쓰도록 가격 저장
          prices[data.id] = {
            price: data.price,
            rate: data.rate,
            marketCap: data.marketCap,
          };
          localStorage.setItem(PRICE_KEY, JSON.stringify(prices));
        }
        await wait(500); // 호출 제한 때문에 간격 두기
      }
      setRefreshing(false);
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
    // 매수가가 0이면 (현재가를 못 불러온 채로 추가된 경우) 지금 현재가로 대신 저장
    if (!(newAsset.price > 0)) {
      const stock = crypto.find((s) => s.id === newAsset.id);
      if (!stock || stock.price <= 0) {
        setError("현재가를 아직 못 불러왔어요. 매수가를 직접 입력해 주세요.");
        return;
      }
      newAsset = { ...newAsset, price: stock.price };
    }
    setAssets((prev) => mapAssets([...prev, newAsset], crypto));
  }

  // index번째 자산 삭제
  function removeAsset(index) {
    setAssets((prev) => prev.filter((a, i) => i !== index));
  }

  return (
    <CryptoContext.Provider
      value={{
        loading,
        refreshing,
        error,
        crypto,
        assets,
        addAsset,
        removeAsset,
      }}
    >
      {children}
    </CryptoContext.Provider>
  );
}

export default CryptoContext;

export function useCrypto() {
  return useContext(CryptoContext);
}
