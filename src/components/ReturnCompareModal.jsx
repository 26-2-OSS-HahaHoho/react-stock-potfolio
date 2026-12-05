import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Button, DatePicker, Empty, Flex, List, Modal, Select, Spin, Tag, Typography } from "antd";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import { fetchReturns } from "../api";
import { useCrypto } from "../context/crypto-context";
import { changeColor } from "../utils";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

const COLORS = ["#e03131", "#1c7ed6", "#2f9e44", "#f08c00", "#7048e8"];
const MAX_COMPARE = 4; // 기준 종목 + 4개 = 선 5개까지만 (그래프가 읽히는 정도)

const presets = [
  { label: "1주", value: [dayjs().subtract(1, "week"), dayjs()] },
  { label: "1개월", value: [dayjs().subtract(1, "month"), dayjs()] },
  { label: "3개월", value: [dayjs().subtract(3, "month"), dayjs()] },
  { label: "6개월", value: [dayjs().subtract(6, "month"), dayjs()] },
  { label: "1년", value: [dayjs().subtract(1, "year"), dayjs()] },
];

function signed(rate) {
  return (rate > 0 ? "+" : "") + rate.toFixed(2) + "%";
}

// stock: 비교 기준 종목 { id, name }, 없으면 닫힌 상태
export default function ReturnCompareModal({ stock, onClose }) {
  const { crypto } = useCrypto();
  const [compareIds, setCompareIds] = useState([]);
  const [range, setRange] = useState(presets[1].value);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 다른 종목으로 다시 열면 이전 결과 지우기
  useEffect(() => {
    setCompareIds([]);
    setResult(null);
    setError("");
  }, [stock?.id]);

  async function handleCompare() {
    setLoading(true);
    setError("");
    try {
      const codes = [stock.id, ...compareIds];
      setResult(await fetchReturns(codes, range[0].format("YYYYMMDD"), range[1].format("YYYYMMDD")));
    } catch (err) {
      setError(err.message || "수익률을 불러오지 못했어요");
    } finally {
      setLoading(false);
    }
  }

  const nameOf = (id) => crypto.find((c) => c.id === id)?.name ?? id;

  // 닫힌 상태(stock = null)에서는 이전 결과가 남아 있어도 그리지 않음
  if (!stock) return null;

  const chartData = result && {
    labels: result[0]?.points.map((p) => dayjs(p.date).format("MM.DD")) ?? [],
    datasets: result.map((r, i) => ({
      label: nameOf(r.code),
      data: r.points.map((p) => p.rate),
      borderColor: COLORS[i % COLORS.length],
      backgroundColor: COLORS[i % COLORS.length],
      borderWidth: r.code === stock.id ? 3 : 1.5, // 기준 종목은 굵게
      pointRadius: 0,
      tension: 0.2,
    })),
  };

  const chartOptions = {
    interaction: { mode: "index", intersect: false },
    plugins: {
      tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${signed(ctx.parsed.y)}` } },
    },
    scales: { y: { ticks: { callback: (v) => v + "%" } } },
  };

  // 수익률 높은 순 요약
  const ranking = result ? [...result].sort((a, b) => b.totalRate - a.totalRate) : [];

  return (
    <Modal
      open={!!stock}
      onCancel={onClose}
      footer={null}
      width={720}
      title={stock && `${stock.name} 수익률 비교`}
      destroyOnClose
    >
      <Flex vertical gap="middle">
        <div>
          <Typography.Text strong>비교할 종목 (최대 {MAX_COMPARE}개)</Typography.Text>
          <Select
            mode="multiple"
            style={{ width: "100%", marginTop: 4 }}
            placeholder="종목 선택"
            value={compareIds}
            onChange={(ids) => setCompareIds(ids.slice(0, MAX_COMPARE))}
            optionFilterProp="label"
            options={crypto
              .filter((c) => c.id !== stock?.id)
              .map((c) => ({ label: c.name, value: c.id }))}
          />
        </div>

        <div>
          <Typography.Text strong>기간</Typography.Text>
          <Flex gap="small" style={{ marginTop: 4 }}>
            <DatePicker.RangePicker
              style={{ flex: 1 }}
              value={range}
              onChange={(v) => v && setRange(v)}
              presets={presets}
              allowClear={false}
              disabledDate={(d) => d.isAfter(dayjs(), "day")}
            />
            <Button type="primary" onClick={handleCompare} loading={loading} disabled={!compareIds.length}>
              비교하기
            </Button>
          </Flex>
        </div>

        {error && <Typography.Text type="danger">{error}</Typography.Text>}

        <Spin spinning={loading}>
          {result ? (
            <>
              <Line data={chartData} options={chartOptions} />
              <List
                size="small"
                style={{ marginTop: 16 }}
                header={
                  <Typography.Text type="secondary">
                    {range[0].format("YYYY.MM.DD")} ~ {range[1].format("YYYY.MM.DD")} 기간 수익률
                  </Typography.Text>
                }
                dataSource={ranking}
                renderItem={(r, i) => (
                  <List.Item>
                    <span>
                      {i + 1}. {nameOf(r.code)} {r.code === stock.id && <Tag>기준</Tag>}
                    </span>
                    <Typography.Text strong style={{ color: changeColor(r.totalRate) }}>
                      {signed(r.totalRate)}
                    </Typography.Text>
                  </List.Item>
                )}
              />
            </>
          ) : (
            <Empty description="비교할 종목과 기간을 고른 뒤 '비교하기'를 눌러 주세요" />
          )}
        </Spin>
      </Flex>
    </Modal>
  );
}
