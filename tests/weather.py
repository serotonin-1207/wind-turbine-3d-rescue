"""기상청 화면 읽기 검사: 한 자리 시각, 결측, 정온, 오래된 값. 인터넷 없이 실행된다."""
from datetime import datetime
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from yeonggwang import KST, latest, observation  # noqa: E402


def row(tm, wind, speed):
    return (f'<tr> <td><a href="city-obs.do?tm={tm}&amp;type=t99&amp;reg=100&amp;stn=252">영광군</a></td> '
            f'<td>75</td> <td>{wind}</td> <td><script>writeWindSpeed(\'{speed}\', false, \'\', \'\', 1);</script></td></tr>')


def fails(call):
    try:
        call()
    except ValueError:
        return True
    return False


at = lambda h, m=20: datetime(2026, 12, 23, h, m, tzinfo=KST)
for hour in range(24):  # 하루 24시간의 시각 표기를 모두 읽는다
    d = observation(row(f'2026.12.23.{hour}:00', '북서', '3.2'), at(hour))
    assert d['observedAt'] == f'2026-12-23T{hour:02}:00:00+09:00' and d['direction'] == 315 and d['speedMs'] == 3.2, d
assert observation(row('2026.12.23.06:00', '정온', '0.1'), at(6))['direction'] is None
assert fails(lambda: observation(row('2026.12.23.6:00', '북', '1.0'), at(12))), '오래된 값'
blank = row('2026.12.23.2:00', '&nbsp;', '&amp;nbsp;')
assert fails(lambda: observation(blank, at(2)))
asked = []


def read(tm):
    asked.append(tm and tm.hour)
    return blank if tm is None else row(f'2026.12.23.{tm.hour}:00', '남', '2.0')


assert latest(at(2), read)['observedAt'].startswith('2026-12-23T01:00') and asked == [None, 1], asked
assert fails(lambda: latest(at(2), lambda tm: '<html></html>'))
print('weather: 24시간 시각 표기, 정온, 결측 보완, 오래된 값 거르기 통과')
