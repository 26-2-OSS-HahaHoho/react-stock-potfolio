"""
한국투자증권 Open API - 국내주식 종목정보 조회
  1) 주식기본조회  GET /uapi/domestic-stock/v1/quotations/search-stock-info  (tr_id CTPF1002R, 실전 전용)
  2) 주식현재가 시세 GET /uapi/domestic-stock/v1/quotations/inquire-price   (tr_id FHKST01010100)

kis_token.py와 같은 폴더에 두고 실행하세요. (.env 공유)
"""
import requests

from script.kis_token import APP_KEY, APP_SECRET, DOMAINS, ENV, get_access_token


def _get(path: str, tr_id: str, params: dict) -> dict:
    headers = {
        "content-type": "application/json; charset=utf-8",
        "authorization": f"Bearer {get_access_token()}",
        "appkey": APP_KEY,
        "appsecret": APP_SECRET,
        "tr_id": tr_id,
        "custtype": "P",  # 개인
    }
    res = requests.get(f"{DOMAINS[ENV]}{path}",
                       headers=headers, params=params, timeout=10)
    res.raise_for_status()
    data = res.json()
    if data.get("rt_cd") != "0":
        raise RuntimeError(f"[{data.get('msg_cd')}] {data.get('msg1')}")
    return data["output"]


def get_stock_info(code: str) -> dict:
    """종목 기본정보 (종목명, 시장, 업종, 상장주식수 등). 모의투자 미지원."""
    if ENV != "real":
        raise RuntimeError("주식기본조회는 실전 도메인에서만 지원됩니다.")
    return _get(
        "/uapi/domestic-stock/v1/quotations/search-stock-info",
        "CTPF1002R",
        {"PRDT_TYPE_CD": "300", "PDNO": code},  # 300 = 주식/ETF/ETN/ELW
    )


def get_price(code: str) -> dict:
    """현재가 시세 (현재가, 등락률, 거래량, PER/PBR 등)."""
    return _get(
        "/uapi/domestic-stock/v1/quotations/inquire-price",
        "FHKST01010100",
        {"FID_COND_MRKT_DIV_CODE": "J", "FID_INPUT_ISCD": code},  # J = 주식
    )


if __name__ == "__main__":
    code = "005930"  # 삼성전자

    if ENV == "real":
        info = get_stock_info(code)
        print("종목명    :", info.get("prdt_abrv_name"))
        print("시장      :", info.get("mket_id_cd"))
        print("업종      :", info.get("std_idst_clsf_cd_name"))
        print("상장주식수:", info.get("lstg_stqt"))

    p = get_price(code)
    print("현재가    :", p.get("stck_prpr"))
    print("전일대비  :", p.get("prdy_vrss"), f"({p.get('prdy_ctrt')}%)")
    print("누적거래량:", p.get("acml_vol"))
    print("PER / PBR :", p.get("per"), "/", p.get("pbr"))
    print("시가총액  :", p.get("hts_avls"), "억원")
