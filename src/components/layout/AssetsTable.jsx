import { Table } from "antd";
import { useCrypto } from "../../context/crypto-context";

const columns = [
  {
    title: "종목명",
    dataIndex: "name",
    sorter: (a, b) => a.name.length - b.name.length,
    sortDirections: ["descend"],
  },
  {
    title: "가격",
    dataIndex: "price",
    defaultSortOrder: "descend",
    sorter: (a, b) => a.price - b.price,
  },
  {
    title: "수량",
    dataIndex: "amount",
    defaultSortOrder: "descend",
    sorter: (a, b) => a.amount - b.amount,
  },
  {
    title: "현재가",
    dataIndex: "currentPrice",
    defaultSortOrder: "descend",
    sorter: (a, b) => a.currentPrice - b.currentPrice,
  },
  {
    title: "수익률",
    dataIndex: "growPercent",
    defaultSortOrder: "descend",
    sorter: (a, b) => a.growPercent - b.growPercent,
    render: (value, row) => (
      <span style={{ color: row.grow ? "#3f8600" : "#cf1322" }}>
        {row.grow ? "+" : "-"}
        {value}%
      </span>
    ),
  },
];

export default function AssetsTable() {
  const { assets } = useCrypto();

  // 같은 코인을 여러 번 추가하면 id가 겹치므로 index를 key로 사용
  const data = assets.map((a, index) => ({
    key: index,
    name: a.name,
    price: a.price,
    currentPrice: a.currentPrice,
    grow: a.grow,
    amount: a.amount,
    growPercent: a.growPercent,
  }));

  return <Table pagination={false} columns={columns} dataSource={data} />;
}
