import { cryptoAssets, cryptoData } from './data'

export function fakeFetchCrypto() {
	return new Promise((resolve, reject) => {
		const connection = true
		if (connection) {
			setTimeout(() => {
				resolve(cryptoData)
			}, 1000)
		} else {
			reject('Something went wrong(')
		}
	})
}

// 종목 현재가 불러오기 (api/price.js 호출)
export async function fetchPrice(code) {
	const res = await fetch('/api/price?code=' + code)
	const data = await res.json()
	if (!res.ok) {
		throw new Error(data.error)
	}
	return data
}

export function fetchAssets() {
	return new Promise((resolve, reject) => {
		const connection = true
		if (connection) {
			setTimeout(() => {
				resolve(cryptoAssets)
			}, 1000)
		} else {
			reject('Something went wrong(')
		}
	})
}
