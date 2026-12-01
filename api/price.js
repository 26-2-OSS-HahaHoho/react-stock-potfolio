// KIS 모의투자 서버 주소
const BASE_URL = 'https://openapivts.koreainvestment.com:29443'

// 발급받은 토큰을 저장해 두는 변수 (함수가 켜져 있는 동안 재사용)
let savedToken = null
let tokenExpireTime = 0

async function getToken() {
	// 저장된 토큰이 아직 유효하면 그대로 사용
	if (savedToken && Date.now() < tokenExpireTime) {
		return savedToken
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
		throw new Error('토큰 발급 실패')
	}

	savedToken = data.access_token
	// 만료 1시간 전까지만 사용 (expires_in은 초 단위)
	tokenExpireTime = Date.now() + (data.expires_in - 3600) * 1000
	return savedToken
}

export default async function handler(req, res) {
	const code = req.query.code

	// 키가 설정 안 되어 있으면 바로 에러
	if (!process.env.KIS_APP_KEY || !process.env.KIS_APP_SECRET) {
		return res.status(500).json({ error: 'API 키가 설정되지 않았어요' })
	}

	// 종목코드는 숫자 6자리만 허용
	if (!/^\d{6}$/.test(code || '')) {
		return res.status(400).json({ error: '종목코드를 확인해 주세요' })
	}

	try {
		const token = await getToken()

		const url =
			BASE_URL +
			'/uapi/domestic-stock/v1/quotations/inquire-price' +
			'?FID_COND_MRKT_DIV_CODE=J&FID_INPUT_ISCD=' +
			code

		const kisRes = await fetch(url, {
			headers: {
				'content-type': 'application/json',
				authorization: 'Bearer ' + token,
				appkey: process.env.KIS_APP_KEY,
				appsecret: process.env.KIS_APP_SECRET,
				tr_id: 'FHKST01010100',
			},
		})
		const data = await kisRes.json()

		// rt_cd가 "0"이 아니면 실패
		if (data.rt_cd !== '0') {
			return res.status(502).json({ error: data.msg1 })
		}

		// 문자열로 오는 값을 숫자로 바꿔서 보내기
		res.status(200).json({
			code: code,
			price: Number(data.output.stck_prpr),
			rate: Number(data.output.prdy_ctrt),
		})
	} catch (err) {
		res.status(500).json({ error: '현재가를 불러오지 못했어요' })
	}
}