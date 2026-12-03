import { Table } from 'antd'
import { useCrypto } from '../../context/crypto-context'

const columns = [
	{
		title: 'Name',
		dataIndex: 'name',
		sorter: (a, b) => a.name.length - b.name.length,
		sortDirections: ['descend'],
	},
	{
		title: 'Price, $',
		dataIndex: 'price',
		defaultSortOrder: 'descend',
		sorter: (a, b) => a.price - b.price,
	},
	{
		title: 'Amount',
		dataIndex: 'amount',
		defaultSortOrder: 'descend',
		sorter: (a, b) => a.amount - b.amount,
	},
]

export default function AssetsTable() {
	const { assets } = useCrypto()

	// 같은 코인을 여러 번 추가하면 id가 겹치므로 index를 key로 사용
	const data = assets.map((a, index) => ({
		key: index,
		name: a.name,
		price: a.price,
		amount: a.amount,
	}))

	return <Table pagination={false} columns={columns} dataSource={data} />
}
