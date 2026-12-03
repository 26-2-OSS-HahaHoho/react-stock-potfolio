import { createContext, useContext, useEffect, useState } from "react";
import { fakeFetchCrypto, fetchAssets } from "../api";
import { percentDifference } from "../utils";

const CryptoContext = createContext({
  assets: [],
  crypto: [],
  loading: false,
});

export function CryptoContextProvider({ children }) {
  const [loading, setLoading] = useState(false);
  const [crypto, setCrypto] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loaded, setLoaded] = useState(false);

  function mapAssets(assets, result) {
    return assets.map((asset) => {
      const coin = result.find((c) => c.id === asset.id);
      return {
        grow: asset.price < coin.price,
        growPercent: percentDifference(coin.price, asset.price),
        totalAmount: asset.amount * coin.price,
        totalProfit: asset.amount * coin.price - asset.amount * asset.price,
        name: coin.name,
        ...asset,
        currentPrice: coin.price,
      };
    });
  }

  useEffect(() => {
    async function preload() {
      setLoading(true);
      const { result } = await fakeFetchCrypto();

      // 저장된 기록이 있으면 그걸 쓰고, 없으면 기본 데이터 사용
      const saved = localStorage.getItem("assets");
      const assets = saved ? JSON.parse(saved) : await fetchAssets();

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
    localStorage.setItem("assets", JSON.stringify(list));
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
      value={{ loading, crypto, assets, addAsset, removeAsset }}
    >
      {children}
    </CryptoContext.Provider>
  );
}

export default CryptoContext;

export function useCrypto() {
  return useContext(CryptoContext);
}
