import { Divider, Tag, Typography } from "antd";
import { changeColor, formatKrwUnit, formatWon } from "../utils";
import CoinInfo from "./CoinInfo";

export default function CoinInfoModal({ coin }) {
  return (
    <>
      <CoinInfo coin={coin} withSymbol />
      <Divider />
      <Typography.Paragraph>
        <Typography.Text strong>전일 대비: </Typography.Text>
        <Tag color={changeColor(coin.rate)}>
          {coin.rate > 0 ? "+" : ""}
          {coin.rate}%
        </Tag>
      </Typography.Paragraph>
      <Typography.Paragraph>
        <Typography.Text strong>현재가: </Typography.Text>
        {formatWon(coin.price)}
      </Typography.Paragraph>
      {coin.marketCap > 0 && (
        <Typography.Paragraph>
          <Typography.Text strong>시가총액: </Typography.Text>
          {formatKrwUnit(coin.marketCap)}원
        </Typography.Paragraph>
      )}
    </>
  );
}
