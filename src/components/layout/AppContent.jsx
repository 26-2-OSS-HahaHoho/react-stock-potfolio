import { Layout, Typography } from 'antd'
import { useCrypto } from '../../context/crypto-context'
import AssetsTable from './AssetsTable'
import PortfolioChart from './PortfolioChart'
import SectorTable from './SectorTable'
import { formatWon } from '../../utils'

const contentStyle = {
	textAlign: 'center',
	minHeight: 'calc(100vh - 60px)',
	color: '#fff',
	backgroundColor: '#0d1b2a',
	padding: '1rem',
}

export default function AppContent() {
	const { assets } = useCrypto()

	// 카드와 같은 값(totalAmount)을 더해서 총 평가금액 계산
	const total = assets.reduce((acc, asset) => acc + asset.totalAmount, 0)

	return (
		<Layout.Content style={contentStyle}>
			<Typography.Title level={3} style={{ textAlign: 'left', color: '#fff' }}>
				총 평가금액:{' '}
				{formatWon(total)}
			</Typography.Title>
			<PortfolioChart />
			<AssetsTable />
			<SectorTable />
		</Layout.Content>
	)
}