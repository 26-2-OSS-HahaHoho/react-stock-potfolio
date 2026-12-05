// 대표 종목 20개 (가격은 API에서 불러옴)
// 시장 비교용 종목 (KODEX 200)
export const MARKET_ID = "069500";
// sector: 업종, type: 유형 (분산투자 점수 계산용)
export const stockList = [
  { id: "005930", name: "삼성전자", sector: "반도체", type: "개별종목" },
  { id: "000660", name: "SK하이닉스", sector: "반도체", type: "개별종목" },
  { id: "373220", name: "LG에너지솔루션", sector: "2차전지", type: "개별종목" },
  { id: "207940", name: "삼성바이오로직스", sector: "바이오", type: "개별종목" },
  { id: "005380", name: "현대차", sector: "자동차", type: "개별종목" },
  { id: "035420", name: "NAVER", sector: "인터넷", type: "개별종목" },
  { id: "035720", name: "카카오", sector: "인터넷", type: "개별종목" },
  { id: "105560", name: "KB금융", sector: "금융", type: "개별종목" },
  { id: "069500", name: "KODEX 200", sector: "국내지수", type: "ETF" },
  { id: "360750", name: "TIGER 미국S&P500", sector: "해외지수", type: "ETF" },

  // 추가 10개
  { id: "068270", name: "셀트리온", sector: "바이오", type: "개별종목" },
  { id: "000270", name: "기아", sector: "자동차", type: "개별종목" },
  { id: "006400", name: "삼성SDI", sector: "2차전지", type: "개별종목" },
  { id: "005490", name: "POSCO홀딩스", sector: "철강", type: "개별종목" },
  { id: "055550", name: "신한지주", sector: "금융", type: "개별종목" },
  { id: "012450", name: "한화에어로스페이스", sector: "방산", type: "개별종목" },
  { id: "329180", name: "HD현대중공업", sector: "조선", type: "개별종목" },
  { id: "017670", name: "SK텔레콤", sector: "통신", type: "개별종목" },
  { id: "133690", name: "TIGER 미국나스닥100", sector: "해외지수", type: "ETF" },
  { id: "114260", name: "KODEX 국고채3년", sector: "채권", type: "ETF" },
];

// 처음 보유 자산 (없음)
export const stockAssets = [];
