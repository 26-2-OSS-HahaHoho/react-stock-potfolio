// 종목 현재가 불러오기 (api/price.js 호출)
export async function fetchPrice(code) {
	const res = await fetch('/api/price?code=' + code)
	const data = await res.json()
	if (!res.ok) {
		throw new Error(data.error)
	}
	return data
}