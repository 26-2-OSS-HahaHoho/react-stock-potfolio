# 📈 React Stock Portfolio

코인 포트폴리오 오픈소스를 기반으로, **한국투자증권 KIS Open API(모의투자)**를 연동한 주식 포트폴리오 관리 웹앱입니다.
보유 주식을 기록하면 현재가로 평가금액·손익·수익률을 계산해 보여줍니다.

🔗 **배포 주소**: https://react-stock-potfolio-omega.vercel.app/

## 원본 프로젝트

- 원본: [CyberPsychoPlus/React-crypto-portfolio](https://github.com/CyberPsychoPlus/React-crypto-portfolio)
- 라이선스: MIT (원본 라이선스와 출처를 유지합니다)

## 주요 기능

| 구분 | 기능 |
|---|---|
| 기존 기능 | 자산 추가, 보유 자산 카드, 자산 비중 파이 차트, 보유 표 |
| 매매 기록 저장 | localStorage에 저장해서 새로고침해도 유지, 확인창 후 삭제 |
| 현재가 조회 | KIS API로 보유 종목 현재가를 불러와 평가금액·손익·수익률 계산 |
| 수익률 비교 | KIS 기간별 시세로 종목 수익률 비교 |
| 업종별 분석 | 업종별 비중 표 |
| 모바일 대응 | 카드 세로 배치, 표 가로 스크롤 |

## 기술 스택

- React 18, Vite, Ant Design, react-chartjs-2, Context API
- Vercel Serverless Functions (`api/price.js`, `api/chart.js`)
- 한국투자증권 KIS Open API (모의투자)

## 구조

```
React 화면  →  /api/price, /api/chart (Vercel 서버 함수)  →  KIS 모의투자 서버
```

API 키는 서버 함수에서만 사용하고 브라우저 코드에는 포함하지 않습니다.

## 실행 방법

```bash
git clone https://github.com/26-2-OSS-HahaHoho/react-stock-potfolio.git
cd react-stock-potfolio
npm install
```

1. [KIS Developers](https://apiportal.koreainvestment.com)에서 모의투자 App Key / App Secret 발급
2. `.env.example`을 복사해서 `.env`를 만들고 키 입력 (`.env`는 Git에 올리지 않음)
3. 실행

```bash
# 화면만 확인 (API 기능 제외)
npm run dev

# API 기능까지 확인 (Vercel CLI 필요)
npm i -g vercel
vercel dev
```

배포 시에는 Vercel 프로젝트의 Environment Variables에 `KIS_APP_KEY`, `KIS_APP_SECRET`를 등록합니다.

## 팀 정보 (하하호호)

| 이름 | 역할 |
|---|---|
| 차주호 | API 연동, 배포 |
| 배진하 | 화면 및 매매 기록 기능 |

## License

This project is based on [React-crypto-portfolio](https://github.com/CyberPsychoPlus/React-crypto-portfolio) by CyberPsychoPlus, licensed under the MIT License.