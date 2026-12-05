// 종목 현재가 불러오기 (api/price.js 호출)
export async function fetchPrice(code) {
	const res = await fetch('/api/price?code=' + code)
	const data = await res.json()
	if (!res.ok) {
		throw new Error(data.error)
	}
	return data
}

// 기간 수익률 불러오기 (api/chart.js 호출)
// 돌려주는 형태: [{ code, totalRate, points: [{ date: "YYYYMMDD", rate }] }]  (rate = 시작일 대비 누적 수익률 %)
export async function fetchReturns(codes, from, to) {
	const result = []
	for (const code of codes) {
		const res = await fetch('/api/chart?code=' + code + '&from=' + from + '&to=' + to)
		const data = await res.json()
		if (!res.ok) {
			throw new Error(data.error)
		}
		if (data.prices.length === 0) {
			throw new Error('선택한 기간에 거래일이 없어요')
		}

		// 첫날 종가 기준 누적 수익률 = (그날 종가 - 첫날 종가) / 첫날 종가 * 100
		const first = data.prices[0].close
		const points = data.prices.map((p) => ({
			date: p.date,
			rate: +(((p.close - first) / first) * 100).toFixed(2),
		}))

		result.push({ code, totalRate: points[points.length - 1].rate, points })
		await new Promise((resolve) => setTimeout(resolve, 500)) // 호출 제한 때문에 간격 두기
	}
	return result
}
