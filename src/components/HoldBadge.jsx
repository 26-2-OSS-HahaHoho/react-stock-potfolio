import { Progress, Typography } from "antd";
import { holdDays, holdStage } from "../utils";

// 오래 보유할수록 새싹 → 묘목 → 나무 → 열매로 자라는 표시
export default function HoldBadge({ date }) {
  const days = holdDays(date);
  const stage = holdStage(days);

  // 다음 단계까지 얼마나 왔는지 (%)
  const percent = stage.next
    ? Math.round(((days - stage.min) / (stage.next - stage.min)) * 100)
    : 100;

  return (
    <div style={{ marginTop: 8 }}>
      <Typography.Text strong>
        {stage.icon} {stage.name}
      </Typography.Text>
      <Typography.Text type="secondary"> · {days}일째 보유</Typography.Text>
      <Progress percent={percent} size="small" showInfo={false} strokeColor="#52c41a" />
      {stage.next && (
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          다음 단계까지 {stage.next - days}일
        </Typography.Text>
      )}
    </div>
  );
}