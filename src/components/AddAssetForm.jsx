import {
  Button,
  DatePicker,
  Divider,
  Form,
  InputNumber,
  Result,
  Select,
  Space,
} from "antd";
import { useRef, useState } from "react";
import { useCrypto } from "../context/crypto-context";
import CoinInfo from "./CoinInfo";
import { addComma, formatWon } from "../utils";

const validateMessages = {
  required: "${label}을(를) 입력해 주세요",
  types: {
    number: "${label}은(는) 숫자여야 해요",
  },
  number: {
    range: "${label}은(는) ${min}에서 ${max} 사이여야 해요",
  },
};

export default function AddAssetForm({ onClose }) {
  const [form] = Form.useForm();
  const { crypto, addAsset } = useCrypto();
  const [coin, setCoin] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const assetRef = useRef();

  if (submitted) {
    return (
      <Result
        status="success"
        title="자산이 추가되었어요"
        subTitle={`${coin.name} ${addComma(assetRef.current.amount)}주를 ${formatWon(assetRef.current.price)}에 추가했어요`}
        extra={[
          <Button type="primary" key="console" onClick={onClose}>
            닫기
          </Button>,
        ]}
      />
    );
  }

  if (!coin) {
    return (
      <Select
        style={{ width: "100%" }}
        onSelect={(v) => setCoin(crypto.find((c) => c.id === v))}
        placeholder="종목 선택"
        options={crypto.map((coin) => ({
          label: coin.name,
          value: coin.id,
          icon: coin.icon,
        }))}
        optionRender={(option) => (
          <Space>
            <img
              style={{ width: 20 }}
              src={option.data.icon}
              alt={option.data.label}
            />{" "}
            {option.data.label}
          </Space>
        )}
      />
    );
  }

  function onFinish(values) {
    const newAsset = {
      id: coin.id,
      amount: values.amount,
      price: values.price,
      date: values.date?.$d ?? new Date(),
    };
    assetRef.current = newAsset;
    setSubmitted(true);
    addAsset(newAsset);
  }

  function handleAmountChange(value) {
    const price = form.getFieldValue("price");
    form.setFieldsValue({
      total: +(value * price).toFixed(2),
    });
  }

  function handlePriceChange(value) {
    const amount = form.getFieldValue("amount");
    form.setFieldsValue({
      total: +(amount * value).toFixed(2),
    });
  }

  return (
    <Form
      form={form}
      name="basic"
      labelCol={{
        span: 4,
      }}
      wrapperCol={{
        span: 10,
      }}
      style={{
        maxWidth: 600,
      }}
      initialValues={{
        price: +coin.price.toFixed(2),
      }}
      onFinish={onFinish}
      validateMessages={validateMessages}
    >
      <CoinInfo coin={coin} />
      <Divider />

      <Form.Item
        label="수량"
        name="amount"
        rules={[
          {
            required: true,
            type: "number",
            min: 0,
          },
        ]}
      >
        <InputNumber
          placeholder="수량 입력"
          onChange={handleAmountChange}
          style={{ width: "100%" }}
        />
      </Form.Item>

      <Form.Item label="매수가" name="price">
        <InputNumber
          onChange={handlePriceChange}
          style={{ width: "100%" }}
          prefix="₩"
          formatter={addComma}
          parser={(v) => v.replace(/,/g, "")}
        />
      </Form.Item>

      <Form.Item label="매수 일시" name="date">
        <DatePicker showTime />
      </Form.Item>

      <Form.Item label="총액" name="total">
        <InputNumber
          disabled
          style={{ width: "100%" }}
          prefix="₩"
          formatter={addComma}
          parser={(v) => v.replace(/,/g, "")}
        />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit">
          자산 추가
        </Button>
      </Form.Item>
    </Form>
  );
}
