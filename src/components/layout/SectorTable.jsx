import { Table, Tooltip, Typography } from "antd";
import { useCrypto } from "../../context/crypto-context";
import { stockList } from "../../data";
import { formatWon, groupBySector } from "../../utils";

// 업종마다 고정 색 (data.js에 나오는 업종 순서대로 배정, 업종이 늘면 색이 반복됨)
const PALETTE = [
  "#4c6ef5", "#f03e3e", "#37b24d", "#f59f00", "#ae3ec9", "#1098ad",
  "#f76707", "#74b816", "#d6336c", "#7048e8", "#0ca678", "#e8590c",
];
const SECTORS = [...new Set(stockList.map((s) => s.sector))];

function sectorColor(sector) {
  const i = SECTORS.indexOf(sector);
  return i === -1 ? "#868e96" : PALETTE[i % PALETTE.length]; // 기타는 회색
}

function Dot({ color }) {
  return (
    <span
      style={{
        display: "inline-block",
        width: 10,
        height: 10,
        borderRadius: 2,
        background: color,
        marginRight: 8,
      }}
    />
  );
}

const columns = [
  {
    title: "업종",
    dataIndex: "sector",
    render: (sector) => (
      <>
        <Dot color={sectorColor(sector)} />
        {sector}
      </>
    ),
  },
  {
    title: "보유 종목",
    dataIndex: "names",
    render: (names) => names.join(", "),
  },
  {
    title: "평가금액",
    dataIndex: "amount",
    render: formatWon,
  },
  {
    title: "비중",
    dataIndex: "percent",
    render: (percent) => percent.toFixed(1) + "%",
  },
];

// 내 포트폴리오에서 업종별로 몇 %를 차지하는지 보여주는 막대 + 표
export default function SectorTable() {
  const { assets, crypto } = useCrypto();
  const data = groupBySector(assets, crypto).filter((g) => g.percent > 0);

  return (
    <div style={{ marginTop: "1.5rem" }}>
      <Typography.Title level={4} style={{ color: "#fff", textAlign: "left" }}>
        업종별 분포
      </Typography.Title>

      {data.length > 0 && (
        // 전체 = 100%인 긴 막대 하나를 업종 비중만큼 나눔
        <div
          style={{
            display: "flex",
            height: 40,
            borderRadius: 8,
            overflow: "hidden",
            marginBottom: "1rem",
          }}
        >
          {data.map((g) => (
            <Tooltip
              key={g.sector}
              title={
                <>
                  <b>
                    {g.sector} {g.percent.toFixed(1)}%
                  </b>
                  <div>{g.names.join(", ")}</div>
                  <div>{formatWon(g.amount)}</div>
                </>
              }
            >
              <div
                style={{
                  width: g.percent + "%",
                  background: sectorColor(g.sector),
                  color: "#fff",
                  fontSize: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  cursor: "default",
                }}
              >
                {/* 칸이 좁으면 글자는 숨기고 호버로만 확인 */}
                {g.percent >= 8 && `${g.sector} ${g.percent.toFixed(0)}%`}
              </div>
            </Tooltip>
          ))}
        </div>
      )}

      <Table
        pagination={false}
        columns={columns}
        dataSource={data}
        rowKey="sector"
        scroll={{ x: "max-content" }} // 화면보다 넓으면 표만 가로 스크롤
      />
    </div>
  );
}