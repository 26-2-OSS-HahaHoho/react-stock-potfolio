// 종목 현재가 불러오기 (api/price.js 호출)
export async function fetchPrice(code) {
	const res = await fetch('/api/price?code=' + code)
	const data = await res.json()
	if (!res.ok) {
		throw new Error(data.error)
	}
	return data
}

// 기간 수익률 불러오기
// 돌려주는 형태: [{ code, totalRate, points: [{ date: "YYYYMMDD", rate }] }]  (rate = 시작일 대비 누적 수익률 %)
// shortcut: UI 확인용 가짜 데이터, api 단(일별 시세 inquire-daily-price)이 생기면 그 호출로 교체
export async function fetchReturns(codes, from, to) {
	await new Promise((resolve) => setTimeout(resolve, 400))
	const dates = []
	for (let d = new Date(from.slice(0, 4), from.slice(4, 6) - 1, from.slice(6)); ; d.setDate(d.getDate() + 1)) {
		const ymd = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0')
		if (ymd > to) break
		if (d.getDay() !== 0 && d.getDay() !== 6) dates.push(ymd)
	}
	return codes.map((code) => {
		let rate = 0
		const points = dates.map((date, i) => {
			if (i > 0) rate += Math.random() * 4 - 1.9
			return { date, rate: +rate.toFixed(2) }
		})
		return { code, totalRate: rate, points }
	})
}
