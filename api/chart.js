import fs from 'node:fs'

// KIS 모의투자 서버 주소
const BASE_URL = 'https://openapivts.koreainvestment.com:29443'

// price.js와 같은 토큰 파일을 같이 사용 (토큰 발급은 1분당 1회 제한)
const TOKEN_FILE = '/tmp/kis_token.json'

async function getToken() {
	// 저장된 토큰이 아직 유효하면 그대로 사용
	try {
		const saved = JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf-8'))
		if (Date.now() < saved.expireTime) return saved.token
	} catch {
		// 파일이 없거나 깨졌으면 새로 발급
	}

	const res = await fetch(BASE_URL + '/oauth2/tokenP', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({
			grant_type: 'client_credentials',
			appkey: process.env.KIS_APP_KEY,
			appsecret: process.env.KIS_APP_SECRET,
		}),
	})
	const data = await res.json()

	if (!data.access_token) {
		throw new Error('토큰 발급 실패: ' + JSON.stringify(data))
	}

	// 만료 1시간 전까지만 사용 (expires_in은 초 단위)
	const expireTime = Date.now() + (data.expires_in - 3600) * 1000
	fs.writeFileSync(TOKEN_FILE, JSON.stringify({ token: data.access_token, expireTime }))
	return data.access_token
}

// 두 날짜(YYYYMMDD) 사이가 며칠인지
function dayDiff(from, to) {
	const a = new Date(from.slice(0, 4), from.slice(4, 6) - 1, from.slice(6))
	const b = new Date(to.slice(0, 4), to.slice(4, 6) - 1, to.slice(6))
	return (b - a) / (1000 * 60 * 60 * 24)
}

// 기간별 종가 조회: /api/chart?code=005930&from=20260101&to=20261205
export default async function handler(req, res) {
	const { code, from, to } = req.query

	if (!process.env.KIS_APP_KEY || !process.env.KIS_APP_SECRET) {
		return res.status(500).json({ error: 'API 키가 설정되지 않았어요' })
	}

	// 종목코드 6자리, 날짜 8자리 숫자만 허용
	if (!/^\d{6}$/.test(code || '') || !/^\d{8}$/.test(from || '') || !/^\d{8}$/.test(to || '')) {
		return res.status(400).json({ error: '종목코드나 날짜를 확인해 주세요' })
	}

	// 한 번에 최대 100개라서 기간이 길면(약 4~5개월 넘으면) 주봉으로 받기
	const period = dayDiff(from, to) > 140 ? 'W' : 'D'

	try {
		const token = await getToken()

		const url =
			BASE_URL +
			'/uapi/domestic-stock/v1/quotations/inquire-daily-itemchartprice' +
			'?FID_COND_MRKT_DIV_CODE=J&FID_INPUT_ISCD=' + code +
			'&FID_INPUT_DATE_1=' + from +
			'&FID_INPUT_DATE_2=' + to +
			'&FID_PERIOD_DIV_CODE=' + period +
			'&FID_ORG_ADJ_PRC=0' // 0: 수정주가

		// 초당 호출 제한(EGW00201)에 걸리면 1초 쉬고 최대 3번까지 다시 시도
		let data
		for (let i = 0; i < 3; i++) {
			const kisRes = await fetch(url, {
				headers: {
					'content-type': 'application/json',
					authorization: 'Bearer ' + token,
					appkey: process.env.KIS_APP_KEY,
					appsecret: process.env.KIS_APP_SECRET,
					tr_id: 'FHKST03010100',
				},
			})
			data = await kisRes.json()
			if (data.msg_cd !== 'EGW00201') break
			await new Promise((resolve) => setTimeout(resolve, 1000))
		}

		// rt_cd가 "0"이 아니면 실패
		if (data.rt_cd !== '0') {
			return res.status(502).json({ error: data.msg1 })
		}

		// output2는 최신 날짜가 먼저 와서 뒤집기, 빈 칸은 빼기
		const prices = (data.output2 || [])
			.filter((d) => d.stck_bsop_date)
			.map((d) => ({ date: d.stck_bsop_date, close: Number(d.stck_clpr) }))
			.reverse()

		res.status(200).json({ code: code, prices: prices })
	} catch (err) {
		console.error(err) // 실제 원인은 vercel dev 터미널에서 확인
		res.status(500).json({ error: '기간 시세를 불러오지 못했어요' })
	}
}