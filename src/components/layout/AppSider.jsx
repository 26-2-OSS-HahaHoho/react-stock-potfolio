import { ArrowDownOutlined, ArrowUpOutlined, MinusOutlined } from '@ant-design/icons'
import {
	Button,
	Card,
	Grid,
	Layout,
	List,
	Popconfirm,
	Statistic,
	Tag,
	Typography,
} from 'antd'

import { useContext } from 'react'
import CryptoContext from '../../context/crypto-context'
import { addComma, changeColor, formatWon } from '../../utils'
import HoldBadge from '../HoldBadge'

const siderStyle = {
	padding: '1rem',
}

export default function AppSider() {
	const { assets, removeAsset } = useContext(CryptoContext)
	const screens = Grid.useBreakpoint()
	const isMobile = screens.md === false // 768px보다 좁으면 모바일

	return (
		<Layout.Sider width={isMobile ? '100%' : '25%'} style={siderStyle}>
			{assets.map((asset, index) => (
				<Card key={index} style={{ marginBottom: '1rem' }}>
					<Statistic
						title={asset.name}
						value={formatWon(asset.totalAmount)}
						valueStyle={{ color: changeColor(asset.totalProfit) }}
						prefix={
							asset.totalProfit > 0 ? <ArrowUpOutlined /> :
							asset.totalProfit < 0 ? <ArrowDownOutlined /> : <MinusOutlined />
						}
					/>
					<List
						size='small'
						dataSource={[
							{
								title: '평가손익',
								value: asset.totalProfit,
								withTag: true,
							},
							{ title: '보유 수량', value: asset.amount, isPlain: true },
						]}
						renderItem={item => (
							<List.Item>
								<span>{item.title}</span>
								<span>
									{item.withTag && (
										<Tag color={changeColor(asset.totalProfit)}>
											{asset.growPercent}%
										</Tag>
									)}
									{item.isPlain && addComma(item.value)}
									{!item.isPlain && (
										<Typography.Text style={{ color: changeColor(asset.totalProfit) }}>
											{formatWon(item.value)}
										</Typography.Text>
									)}
								</span>
							</List.Item>
						)}
					/>
					{/* 장기보유 키우기: 보유 기간에 따라 새싹 → 묘목 → 나무 → 열매 */}
					<HoldBadge date={asset.date} />
					{/* 삭제 버튼: 확인창에서 삭제를 누르면 index번째 자산 삭제 */}
					<Popconfirm
						title='이 자산을 삭제할까요?'
						okText='삭제'
						cancelText='취소'
						onConfirm={() => removeAsset(index)}
					>
						<Button danger size='small' style={{ marginTop: 8 }}>
							삭제
						</Button>
					</Popconfirm>
				</Card>
			))}
		</Layout.Sider>
	)
}