import fs from 'node:fs'

// KIS 모의투자 서버 주소
const BASE_URL = 'https://openapivts.koreainvestment.com:29443'

// vercel dev는 요청마다 함수를 새로 띄워 메모리 변수가 사라지므로 파일에 저장 (토큰 발급은 1분당 1회 제한)
// shortcut: /tmp는 Vercel 인스턴스끼리 공유되지 않음, 배포 후에도 제한에 걸리면 Vercel KV 등으로 교체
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

		// 모의투자 서버는 초당 2건 제한(EGW00201): 걸리면 1초 쉬고 최대 3번까지 다시 시도
		let data
		for (let i = 0; i < 3; i++) {
			const kisRes = await fetch(url, {
				headers: {
					'content-type': 'application/json',
					authorization: 'Bearer ' + token,
					appkey: process.env.KIS_APP_KEY,
					appsecret: process.env.KIS_APP_SECRET,
					tr_id: 'FHKST01010100',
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

		// 문자열로 오는 값을 숫자로 바꿔서 보내기
		res.status(200).json({
			code: code,
			price: Number(data.output.stck_prpr),
			rate: Number(data.output.prdy_ctrt),
			marketCap: Number(data.output.hts_avls) * 1e8, // hts_avls는 억원 단위
		})
	} catch (err) {
		console.error(err) // 실제 원인은 vercel dev 터미널에서 확인
		res.status(500).json({ error: '현재가를 불러오지 못했어요' })
	}
}