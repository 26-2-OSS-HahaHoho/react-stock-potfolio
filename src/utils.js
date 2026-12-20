export function percentDifference(a, b) {
  return +(100 * Math.abs((a - b) / b)).toFixed(2);
}

// 시가총액 표시: 1113131400000000 -> "1,113조 1,314억"
export function formatKrwUnit(num) {
  const jo = Math.floor(num / 1e12);
  const eok = Math.round((num % 1e12) / 1e8);
  if (jo === 0) return addComma(eok) + "억";
  return addComma(jo) + "조" + (eok ? " " + addComma(eok) + "억" : "");
}

// 한국식 등락 색상: 상승 빨강, 하락 파랑, 보합 회색
export function changeColor(diff) {
  if (diff > 0) return "#e03131";
  if (diff < 0) return "#1c7ed6";
  return "#868e96";
}

// 세 자리마다 콤마: 1000000 -> "1,000,000" (소수점 아래는 건드리지 않음)
export function addComma(num) {
  const [int, dec] = String(num).split(".");
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (dec ? "." + dec : "");
}

// 원화 표시: 원 단위로 반올림, 음수는 -₩1,234
export function formatWon(num) {
  const won = Math.round(num);
  return (won < 0 ? "-" : "") + "₩" + addComma(Math.abs(won));
}

// 업종별 분포: 보유 자산을 업종(sector)으로 묶어 평가금액과 비중(%) 계산, 비중 큰 순
// assets: [{ id, name, totalAmount }], stocks: [{ id, sector }]
export function groupBySector(assets, stocks) {
  const total = assets.reduce((sum, a) => sum + a.totalAmount, 0);
  const groups = {};
  for (const a of assets) {
    const sector = stocks.find((s) => s.id === a.id)?.sector ?? "기타";
    groups[sector] ??= { sector, amount: 0, names: [] };
    groups[sector].amount += a.totalAmount;
    if (!groups[sector].names.includes(a.name)) groups[sector].names.push(a.name);
  }
  return Object.values(groups)
    .map((g) => ({ ...g, percent: total > 0 ? (g.amount / total) * 100 : 0 }))
    .sort((a, b) => b.amount - a.amount);
}

// 매수일로부터 며칠 지났는지 계산
export function holdDays(date) {
  const start = new Date(date).getTime();
  if (isNaN(start)) return 0; // 날짜가 없거나 잘못된 경우
  const diff = Date.now() - start;
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

// 보유 기간에 따라 자라는 단계
const STAGES = [
  { min: 0, icon: "🌱", name: "새싹", next: 30 },
  { min: 30, icon: "🌿", name: "묘목", next: 90 },
  { min: 90, icon: "🌳", name: "나무", next: 365 },
  { min: 365, icon: "🍎", name: "열매 맺은 나무", next: null },
];

// 보유 일수로 현재 단계 찾기
export function holdStage(days) {
  let stage = STAGES[0];
  for (let i = 0; i < STAGES.length; i++) {
    if (days >= STAGES[i].min) stage = STAGES[i];
  }
  return stage;
}