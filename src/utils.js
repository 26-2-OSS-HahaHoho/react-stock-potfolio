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
