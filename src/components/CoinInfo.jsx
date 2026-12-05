import { Flex, Typography } from "antd";

export default function CoinInfo({ coin, withSymbol }) {
  return (
    <Flex align="center">
      {coin.icon && (
        <img
          src={coin.icon}
          alt={coin.name}
          style={{ width: 40, marginRight: 10 }}
        />
      )}
      <Typography.Title level={2} style={{ margin: 0 }}>
        {withSymbol && <span>({coin.id})</span>} {coin.name}
      </Typography.Title>
    </Flex>
  );
}
