import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons'
import {
	Button,
	Card,
	Layout,
	List,
	Popconfirm,
	Statistic,
	Tag,
	Typography,
} from 'antd'

import { useContext } from 'react'
import CryptoContext from '../../context/crypto-context'
import { capitalize } from '../../utils'

const siderStyle = {
	padding: '1rem',
}

export default function AppSider() {
	const { assets, removeAsset } = useContext(CryptoContext)

	return (
		<Layout.Sider width='25%' style={siderStyle}>
			{assets.map((asset, index) => (
				<Card key={index} style={{ marginBottom: '1rem' }}>
					<Statistic
						title={capitalize(asset.id)}
						value={asset.totalAmount}
						precision={2}
						valueStyle={{ color: asset.grow ? '#3f8600' : '#cf1322' }}
						prefix={asset.grow ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
						suffix='$'
					/>
					<List
						size='small'
						dataSource={[
							{
								title: 'Total Profit',
								value: asset.totalProfit,
								withTag: true,
							},
							{ title: 'Asset Amount', value: asset.amount, isPlain: true },
						]}
						renderItem={item => (
							<List.Item>
								<span>{item.title}</span>
								<span>
									{item.withTag && (
										<Tag color={asset.grow ? 'green' : 'red'}>
											{asset.growPercent}%
										</Tag>
									)}
									{item.isPlain && item.value}
									{!item.isPlain && (
										<Typography.Text type={asset.grow ? 'success' : 'danger'}>
											{item.value.toFixed(2)}$
										</Typography.Text>
									)}
								</span>
							</List.Item>
						)}
					/>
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