"""Export only the public hourly Yeonggwang ASOS wind observation."""
from datetime import datetime, timedelta, timezone
import json
import re
import sys
import time
from urllib.request import Request, urlopen

URL = "https://www.weather.go.kr/w/weather/land/city-obs.do"
KST = timezone(timedelta(hours=9))
DIRECTIONS = "북 북북동 북동 동북동 동 동남동 남동 남남동 남 남남서 남서 서남서 서 서북서 북서 북북서".split()


def observation(html, now):
    # 링크의 시각은 0~9시에 '6:00'처럼 한 자리로 나온다.
    for row in re.findall(r"<tr\b[^>]*>(.*?)</tr>", html, re.S):
        station = re.search(r'tm=(\d{4}\.\d\d\.\d\d\.\d{1,2}:\d\d)[^"]*stn=252">영광군</a>', row)
        if not station:
            continue
        date, clock = station[1].rsplit(".", 1)
        hour, minute = map(int, clock.split(":"))
        stamp = datetime.strptime(date, "%Y.%m.%d").replace(tzinfo=KST) + timedelta(hours=hour, minutes=minute)
        if not timedelta(0) <= now - stamp < timedelta(hours=3):
            raise ValueError("Outdated observation")
        match = re.search(r"<td>\s*([가-힣]+)\s*</td>\s*<td><script>writeWindSpeed\('([\d.]+)'", row)
        if not match:
            raise ValueError("Missing wind")
        label, speed = match[1], float(match[2])
        if not 0 <= speed <= 100:
            raise ValueError("Invalid speed")
        degrees = None if label == "정온" else DIRECTIONS.index(label) * 22.5
        return dict(station=252, source=URL, observedAt=stamp.isoformat(), direction=degrees, speedMs=speed)
    raise ValueError("Station missing")


def page(hour=None):
    """hour가 없으면 최신 화면, 있으면 그 정시의 화면을 읽는다. 일시 오류는 세 번까지 다시 시도한다."""
    url = URL if hour is None else f"{URL}?tm={hour:%Y.%m.%d.%H}:00&type=t99&mode=0&reg=100&auto_man=m&stn=0"
    agent = "YeonggwangTraining/1.0 (+https://github.com/serotonin-1207/wind-turbine-3d-rescue)"
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={"User-Agent": agent}), timeout=15) as response:
                return response.read().decode("utf8")
        except OSError:
            if attempt == 2:
                raise
            time.sleep(4 * (attempt + 1))


def latest(now, read=page):
    """최신 값이 비어 있으면(결측) 앞선 정시를 두 번까지 찾아본다."""
    hour = now.replace(minute=0, second=0, microsecond=0)
    problem = None
    for tm in (None, hour - timedelta(hours=1), hour - timedelta(hours=2)):
        try:
            return observation(read(tm), now)
        except (ValueError, OSError) as error:
            problem = error
            print(f"{tm or '최신'}: {error}", file=sys.stderr)
    raise problem


if __name__ == "__main__":
    print(json.dumps(latest(datetime.now(KST)), ensure_ascii=False))
