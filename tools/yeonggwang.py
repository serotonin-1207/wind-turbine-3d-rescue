"""Export only the public hourly Yeonggwang ASOS wind observation."""
from datetime import datetime, timedelta, timezone
import json
import re
from urllib.request import Request, urlopen

URL = "https://www.weather.go.kr/w/weather/land/city-obs.do"
KST = timezone(timedelta(hours=9))
DIRECTIONS = "북 북북동 북동 동북동 동 동남동 남동 남남동 남 남남서 남서 서남서 서 서북서 북서 북북서".split()


def observation(html, now):
    for row in re.findall(r"<tr\b[^>]*>(.*?)</tr>", html, re.S):
        station = re.search(r'tm=(\d{4}\.\d\d\.\d\d\.\d\d:\d\d)[^"]*stn=252">영광군</a>', row)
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


if __name__ == "__main__":
    with urlopen(Request(URL, headers={"User-Agent": "YeonggwangTraining/1.0 (+https://github.com/serotonin-1207/wind-turbine-3d-rescue)"}), timeout=20) as response:
        report = observation(response.read().decode("utf8"), datetime.now(KST))
    print(json.dumps(report, ensure_ascii=False))
