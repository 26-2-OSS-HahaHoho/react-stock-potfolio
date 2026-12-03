"""
한국투자증권 Open API - 접근토큰발급(P)  POST /oauth2/tokenP

필요 패키지: pip install requests python-dotenv

.env 예시
---------
KIS_APP_KEY=발급받은_앱키
KIS_APP_SECRET=발급받은_앱시크릿
KIS_ENV=real          # real(실전) 또는 mock(모의)
"""
import json
import os
from datetime import datetime
from pathlib import Path

import requests
from dotenv import load_dotenv

load_dotenv()

DOMAINS = {
    "real": "https://openapi.koreainvestment.com:9443",
    "mock": "https://openapivts.koreainvestment.com:29443",
}

APP_KEY = os.getenv("KIS_APP_KEY")
APP_SECRET = os.getenv("KIS_APP_SECRET")
ENV = os.getenv("KIS_ENV", "real").lower()
CACHE_FILE = Path(f".kis_token_{ENV}.json")  # .gitignore에 추가 권장


def issue_token() -> dict:
    """새 접근토큰 발급."""
    if not APP_KEY or not APP_SECRET:
        raise RuntimeError(".env에 KIS_APP_KEY / KIS_APP_SECRET을 설정하세요.")
    if ENV not in DOMAINS:
        raise RuntimeError("KIS_ENV는 real 또는 mock이어야 합니다.")

    url = f"{DOMAINS[ENV]}/oauth2/tokenP"
    headers = {"content-type": "application/json; charset=UTF-8"}
    body = {
        "grant_type": "client_credentials",
        "appkey": APP_KEY,
        "appsecret": APP_SECRET,
    }
    res = requests.post(url, headers=headers, data=json.dumps(body), timeout=10)
    if res.status_code != 200:
        raise RuntimeError(f"토큰 발급 실패 [{res.status_code}] {res.text}")

    data = res.json()
    # 응답: access_token, token_type, expires_in, access_token_token_expired
    CACHE_FILE.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    return data


def get_access_token() -> str:
    """캐시된 토큰이 유효하면 재사용, 아니면 새로 발급."""
    if CACHE_FILE.exists():
        cached = json.loads(CACHE_FILE.read_text(encoding="utf-8"))
        expired_at = datetime.strptime(
            cached["access_token_token_expired"], "%Y-%m-%d %H:%M:%S"
        )
        if (expired_at - datetime.now()).total_seconds() > 600:  # 10분 여유
            return cached["access_token"]
    return issue_token()["access_token"]


if __name__ == "__main__":
    token = get_access_token()
    print("access_token:", token[:20] + "...")