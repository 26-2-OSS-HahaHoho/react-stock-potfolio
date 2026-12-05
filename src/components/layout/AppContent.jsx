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
	const { assets, crypto } = useCrypto()

	const cryptoPriceMap = crypto.reduce((acc, c) => {
		acc[c.id] = c.price
		return acc
	}, {})

	return (
		<Layout.Content style={contentStyle}>
			<Typography.Title level={3} style={{ textAlign: 'left', color: '#fff' }}>
				총 평가금액:{' '}
				{formatWon(assets
					.map(asset => asset.amount * cryptoPriceMap[asset.id])
					.reduce((acc, v) => (acc += v), 0))}
			</Typography.Title>
			<PortfolioChart />
			<AssetsTable />
			<SectorTable />
		</Layout.Content>
	)
}
