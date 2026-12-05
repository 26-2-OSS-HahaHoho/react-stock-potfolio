import { ConfigProvider } from 'antd'
import koKR from 'antd/locale/ko_KR'
import dayjs from 'dayjs'
import 'dayjs/locale/ko'
import AppLayout from './components/layout/AppLayout'

dayjs.locale('ko')
import { CryptoContextProvider } from './context/crypto-context'

export default function App() {
	return (
		<ConfigProvider locale={koKR}>
			<CryptoContextProvider>
				<AppLayout />
			</CryptoContextProvider>
		</ConfigProvider>
	)
}
