import { Grid, Layout, Spin } from 'antd'
import { useContext } from 'react'
import CryptoContext from '../../context/crypto-context'
import AppContent from './AppContent'
import AppHeader from './AppHeader'
import AppSider from './AppSider'

export default function AppLayout() {
	const { loading } = useContext(CryptoContext)
	const screens = Grid.useBreakpoint()
	const isMobile = screens.md === false // 768px보다 좁으면 모바일
	if (loading) {
		return <Spin fullscreen />
	}
	return (
		<Layout>
			<AppHeader />
			{/* 모바일에서는 사이드바 배치를 끄고 카드와 본문을 위아래로 쌓기 */}
			<Layout hasSider={!isMobile}>
				<AppSider />
				<AppContent />
			</Layout>
		</Layout>
	)
}