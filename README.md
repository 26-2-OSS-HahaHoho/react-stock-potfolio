📈 React Stock Portfolio

코인 포트폴리오 오픈소스를 기반으로, 한국투자증권 Open API를 활용한 주식 포트폴리오 관리 웹앱으로 개선하는 OSS 팀 프로젝트입니다.

🔗 배포 주소: https://react-stock-potfolio-omega.vercel.app/

원본 프로젝트
원본: CyberPsychoPlus/React-crypto-portfolio
라이선스: MIT (원본 라이선스와 출처를 그대로 유지합니다)
주요 기능
구분	기능	상태
기존 기능	자산 추가, 보유 자산 카드, 자산 비중 파이 차트, 보유 표	✅
추가 기능 1	매매 기록 localStorage 저장 (새로고침해도 유지)	✅
추가 기능 1	자산 삭제 (확인창 후 삭제)	✅
Open API	한국투자증권 API로 현재가 조회	🚧 14주차
추가 기능 2	업종·유형별 포트폴리오 분석 차트	🚧 14주차
기술 스택
React 18, Vite
Ant Design, react-chartjs-2
Context API (상태 관리)
Vercel (배포)
실행 방법
bash
git clone https://github.com/26-2-OSS-HahaHoho/react-stock-potfolio.git
cd react-stock-potfolio
npm install
npm run dev
Node.js 18 이상이 필요합니다.
브라우저에서 http://localhost:5173 접속
팀 정보
이름	역할
차주호	API 연동, 배포
배진하	화면 및 매매 기록 기능
License

This project is based on React-crypto-portfolio by CyberPsychoPlus, licensed under the MIT License.