# 풍력발전기 3D 화재·구조 훈련

풍력발전기 내부·외부를 3D로 살펴보며 화재 진압과 구조를 훈련하는 페이지입니다.

- 공개 페이지: https://serotonin-1207.github.io/wind-turbine-3d-rescue/
- 3D 훈련장은 `index.html` 한 파일로 실행됩니다. `share.jpg`는 링크를 공유할 때 보이는 미리보기 이미지입니다. 웹에서 영광군 바람 자료를 자동으로 조회합니다.

## 처음 접속과 학습 과정

- 처음 열면 시작 화면에서 **학습 과정**, **1분 사용법**, **바로 둘러보기** 가운데 고릅니다. **다음부터 이 화면을 건너뛰기**를 고르면 바로 3D 화면이 열립니다. **교육 자료 → 처음 화면 · 사용법**에서 다시 볼 수 있습니다. `?view=` 링크로 들어오면 시작 화면 없이 해당 장면을 엽니다.
- **학습 과정**은 6단원 27단계입니다. 단계마다 3D 화면이 관련 위치로 이동하고, 단원 끝에 확인 문제 3개가 나옵니다. 종합 평가는 12문제이며 틀린 단원으로 돌아가 복습할 수 있습니다.

| 단원 | 내용 | 바로 열기 |
| --- | --- | --- |
| 1 | 구조 한눈에 보기 | [`?learn=u1`](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?learn=u1) |
| 2 | 출입구와 통로 | [`?learn=u2`](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?learn=u2) |
| 3 | 화재 위치별 위험 | [`?learn=u3`](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?learn=u3) |
| 4 | 멈춤과 전원 차단 | [`?learn=u4`](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?learn=u4) |
| 5 | 신고와 초기 대응 | [`?learn=u5`](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?learn=u5) |
| 6 | 실제 사고에서 배우기 | [`?learn=u6`](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?learn=u6) |

- **교육 자료**에서 용어 사전(35개)을 찾아보고, 단원별 **활동지**와 **정답·해설**을 A4로 인쇄하거나 PDF로 저장할 수 있습니다.
- 진도와 점수는 이용자의 브라우저에만 저장되며 서버로 보내지 않습니다. 자기 학습용이며 공식 교육 이수나 자격을 뜻하지 않습니다.
- **화면 설정 → 시간대**에서 낮, 해질녘, 야간을 바꿉니다. 밝기와 별, 먼 산은 연출이며 특정 날짜의 실제 하늘이 아닙니다. 부품 확대, 사고 사례와 건설 과정은 관찰하기 쉽도록 낮 조명을 사용합니다.
- 화면이 계속 느리면 균형 화질을 권하는 안내가 나옵니다. 사용자가 누를 때만 바뀝니다.

### 학습 내용 고치기

본문과 문제, 용어는 `src/content.js`, 화면은 `src/learn.html`·`src/learn.css`·`src/learn.js`에 있습니다. 고친 뒤 `python tools/build.py`를 실행하면 `index.html`에 합쳐집니다. `index.html`의 `learn-*` 표시 구간은 직접 고치지 마세요. 다음 실행에서 덮어씁니다. `python tests/learn.py`로 시작 화면부터 종합 평가까지 검사합니다.

## 소리

- 풍속 옆 **소리 켜기**를 누르거나 `M` 키를 누르세요. 처음에는 꺼져 있습니다. **화면 설정 → 소리**에서 작게·보통·크게를 고릅니다.
- 날개, 나셀 기계, 변압기, 불, 방수와 수증기, 차량, 드론, 발소리, 문, 낙하산, 차단기, 건설 장비 소리가 장면에 맞춰 납니다. 거리와 방향에 따라 달라지고, 타워와 나셀 안에서는 울리며 바깥 소리가 줄어듭니다.
- 녹음 파일을 쓰지 않습니다. `src/sound.js`가 소리를 켤 때 별도 스레드에서 계산해 만듭니다. 크기와 음색은 교육용 연출이며 실제 소음 측정값이 아닙니다.
- `python tests/sound.py`로 켜고 끄기, 장면별 소리와 시각, 버튼 자리를 확인합니다.

## 영광군 바람과 모바일 조작

- 상단 **바람 표시**를 눌러 관측 시각을 확인하세요. [기상청 도시별 관측](https://www.weather.go.kr/w/weather/land/city-obs.do)의 영광군 252번 지점 자료를 사용합니다. 풍향은 불어오는 방향이고, 화살표는 북쪽을 위로 놓았을 때 바람이 가는 방향입니다. 예를 들어 남동풍이면 연기는 북서쪽으로 흐릅니다.
- **연습용 바람**에서 16방위와 0~30 m/s를 직접 바꿔 보세요. **관측 복귀**를 누르면 자동으로 돌아갑니다. 건설 과정에서도 설명 영역의 바람 설정을 사용합니다. 나무와 화재 연기, 정상 운전 및 건설 마지막 시운전의 나셀 방향과 날개 회전이 함께 반응합니다. 화재 중에는 로터를 멈추고 내부 탐방은 정해진 방향으로 보여 줍니다. 나셀 투시에서는 진입 당시의 방향을 유지해 기계를 관찰할 수 있습니다.
- 바람이 약해 멈춰 있을 때는 풍속 옆 **돌리기**를 누르세요. 풍속 표시는 그대로 두고 분당 약 9.5회로 도는 시연을 시작합니다. 다시 누르면 멈춥니다. 25 m/s 이상이나 화재·구조 시연 중에는 돌지 않습니다.
- 풍속에 비례한 시각화로 약풍에서도 천천히 회전하며 25 m/s 이상은 모형에서 멈춥니다. 개별 기종의 운전 곡선이나 발전소 계측값이 아닙니다. 지표 관측을 허브 높이에 보정하지 않으며 실제 연기 이동이나 현장 접근 판단에 사용할 수 없습니다.
- `.github/workflows/weather.yml`이 약 30분마다 수집합니다. GitHub 예약 실행은 자주 생략되므로, 한 번 수집한 뒤 `wind-wait` 환경에서 30분 기다렸다가 다음 수집을 스스로 시작합니다. 매시 8분·38분 예약은 연결이 끊겼을 때 다시 잇습니다. 최신 값이 비어 있으면 앞선 두 시간의 관측을 찾습니다. `python tests/weather.py`로 읽기 규칙을 검사합니다. `tools/yeonggwang.py`가 지점과 시각, 풍향, 풍속을 추출하고 `weather-data` 브랜치에 변경된 관측만 저장합니다. 예약 실행과 캐시에 따라 지연될 수 있습니다. 웹은 10분마다 다시 확인하고 실패 시 2분 후 재시도합니다. 90분을 넘긴 값 또는 갱신 실패 시 이전 관측으로 표시하고 3시간부터 예시 바람으로 전환합니다. 로컬 파일은 자동 요청 없이 시작하며 인터넷에 연결된 경우 **관측 새로고침**으로 조회할 수 있습니다.
- 모바일에서는 왼손으로 패드를 살짝 밀어 속도를 조절하고 오른손으로 시선을 돌리세요. 화면을 두 손가락으로 나란히 밀면 훈련장 화면 이동, 벌리거나 모으면 확대·축소, 비틀면 회전합니다. 대원 체험 중에는 왼쪽 패드로 걷습니다. **화면 설정 → 터치 감도**에서 감도를 선택할 수 있습니다.
- Chrome과 Python Playwright 설치 후 `python tests/wind.py`로 모의 관측, 방향 정렬, 정온, 오류 복구와 멀티터치를 검사할 수 있습니다.

## [풍력발전기 건설 과정](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction)

[굴착기 본체](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=5&camera=machine)와 [크레인 본체](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=22&camera=machine)를 가까이 볼 수 있습니다. 화면 위쪽에서 **전체 보기**로 돌아가거나 작업 부위를 추적하세요.

[Volvo EC480E 사진과 측면도](https://www.volvoce.com/-/media/volvoce/global/products/excavators/crawler-excavators/brochures/brochure_ec480e_stagev_en_21_20057532_b.pdf?v=unRhPw#page=19)와 [Liebherr LR 11000 풍력 현장 사진](https://www.liebherr.com/shared/media/products/images/wind-special/windenergy-crawler-cranes/windenergy-crawler-cranes-downloads/windenergy-crawler-cranes-download-liebherr-spitzentechnik-krane-f%C3%BCr-die-windkraft.pdf#page=24)을 참고해 두 장비를 Bob으로 모델링했습니다. 차체·붐·운전석·버킷과 궤도판을 구분해 만들고, 격자 붐과 궤도는 부품을 반복 배치합니다. 버킷 연결대와 유압 피스톤, 드럼과 와이어는 작업 자세를 따라 움직입니다. 장비의 일부 치수와 보조 크레인의 구성은 이 훈련 장면에 맞춘 예시입니다.

장비 동작을 바로 보려면 [5단계 굴착](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=5), [22단계 하부 타워](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=22), [26단계 나셀](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=26), [31단계 로터](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=31)를 선택합니다. 3D 화면의 재생 막대를 움직이면 해당 단계에서 원하는 순간을 볼 수 있습니다. 동작 줄이기 환경에서는 단계 다시 보기를 누르면 움직입니다.

[ACCIONA의 엘 코르티호 영상](https://www.youtube.com/watch?v=fI6BMVw_B-Y&t=12s)에서 굴착면과 적치 위치, 격자 붐과 보조 지지대를 살펴보고 [The Big Head Films 시공 영상](https://www.youtube.com/watch?v=rI7GRfhcQbk&t=318s)의 도르래와 인양구를 참고했습니다. 엘 코르티호는 날개를 개별 설치하며 이 모형의 로터 조립 예시는 아래 Mammoet 사례를 참고했습니다. 5단계에서는 버킷이 지나간 곳만 굴착합니다. 이후 반복 굴착과 잔토 반출을 생략하고 6단계에서 굴착이 끝난 현장을 보여 줍니다.

- **버킷 추적**을 누르면 날 끝과 버킷 바닥을 따라갑니다. 한 번의 작업을 480개 구간으로 나눠 지표면 높이를 갱신하고, 깎인 부피로 버킷과 낙하 중인 흙, 덤프트럭에 담긴 흙의 양을 계산합니다. 지반 붕괴와 팽창은 생략했습니다.
- **인양부 추적**을 누르면 훅과 부재를 가까이 볼 수 있습니다. 22·24·25·26·31·32단계에서 재생 막대를 중간에 놓고 **가정 질량**을 바꿔 같은 시점의 장력과 흔들림을 비교하세요. 질량을 바꾸면 일시정지됩니다.
- [cannon-es 0.20.0](https://github.com/pmndrs/cannon-es)로 1/90초마다 매달린 질점에 중력과 이동 관성, 횡풍, 유도력, 와이어의 탄성·감쇠력을 적용합니다. 훅별 하중은 각 와이어 묶음의 합력입니다. 부재 회전과 장비 경로, 주·보조 훅의 하중 분배는 미리 정했습니다. 시간과 치수, 질량과 강성은 설명용 가정값입니다. 실제 인양 계획이나 안전 판정에 사용할 수 없습니다.
- [훈련장 숲 가까이 보기](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=grove)에서 나뭇가지와 잎을 관찰할 수 있습니다. **화면 설정 → 나뭇잎 바람 효과**로 두 화면의 움직임을 켜거나 끕니다. 운영체제에서 동작 줄이기를 선택하면 기본으로 꺼집니다. 건설 단계 재생을 일시 정지하면 나무도 멈춥니다.
- 훈련장과 건설 현장에 같은 하늘, 금속과 유리의 반사, 표면 요철, 주변광과 거리 안개를 적용했습니다. 구조 동선과 장비 지지면은 기존 높이로 유지했습니다. 고도와 식생은 교육용 가상 지형입니다.
- 나무는 실제로 그려지는 지형 삼각형에 심고 줄기와 가지, 잎을 입체로 생성합니다. 가까우면 작은 가지와 개별 잎을, 멀면 가지와 입체 잎 묶음을 그립니다. 주광 방향으로 미리 계산한 수관의 그늘에 가까운 나무의 실시간 그림자를 더합니다. 바람은 위치와 시간에 따라 변화하는 시각 효과이며 화재 확산이나 크레인 하중의 계산값을 나타내지 않습니다.
- [Poly Haven CC0](https://polyhaven.com/license) 자료인 [흙](https://polyhaven.com/a/brown_mud_rocks_01), [작업로](https://polyhaven.com/a/rocky_trail), [자갈과 요철](https://polyhaven.com/a/gravel_road), [항공 촬영 토양](https://polyhaven.com/a/dirt_aerial_02), [초지](https://polyhaven.com/a/rocky_terrain_02), [야외 파노라마](https://polyhaven.com/a/kloofendal_48d_partly_cloudy)를 HTML에 포함했습니다. 재생 중 외부 리소스를 내려받지 않습니다.

[건설 과정 자동 재생](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction)을 열면 조사부터 인계까지 35단계가 한 번 이어집니다. 기본 2배속에서 약 4분이며 마지막 장면에서 멈춥니다. **처음부터**를 누르면 다시 시작합니다. 각 단계의 세 가지 관찰 항목을 순서대로 강조합니다. 검사 항목은 설명용이며 실제 시험 결과를 나타내지 않습니다.

- **자동 시점**에서는 전경과 작업 근접 화면이 번갈아 나옵니다. 드래그하거나 확대하면 **수동 시점**으로 바뀌고, 하단 시점 버튼을 누르면 자동 촬영 구도로 복귀합니다. 수동으로 보는 동안에도 시간은 계속 흐르며 다음 단계는 그 단계의 기본 구도로 열립니다. 동작 줄이기 설정을 사용하면 수동으로 시작합니다.
- [토공용 롤러](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=4)는 [Volvo SD110 계열](https://www.volvoce.com/-/media/volvoce/global/products/compactors/soil-compactors/brochures/brochure_sd110b_en_a8_20047575_a.pdf?v=l3xHPw)의 앞 드럼과 뒤 타이어를, [덤프트럭](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=6)은 [FMX 계열](https://www.volvotrucks.com/en-en/news-stories/press-releases/2020/feb/pr-200227-fmx.html)의 운전실과 6×4 차대를 참고했습니다. 적재함과 운전실 사양, 비율은 교육용으로 조정했습니다.
- [22단계 기초 고정](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=22)은 설치된 앵커에 맞춘 후 고정하고 23단계에서 그라우트 강도 확인과 긴장을 설명합니다. [24·25단계 강재 타워 접합](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=24)은 [GE 3MW 설치 교범 151~152쪽](https://studylib.net/doc/26204171/installation-manual-3mw-dfig-xxhz-en-r02)의 인양구 해제 전 1차 체결과 해제 후 최종 토크 작업을 구분했습니다. 수량, 조임 순서와 노란 확인 표시는 예시이며 실제 작업 기준은 [DNVGL-ST-0054 43쪽](https://www.iims.org.uk/wp-content/uploads/2018/04/DNVGL-ST-0054.pdf#page=43)과 해당 기종의 승인된 설치 지침을 확인해야 합니다.
- [굴착과 운반](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=5), [콘크리트 펌프](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=16), [붐 조립과 타워 반입](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=21), [날개 운반](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=28)부터 볼 수 있습니다.
- 재생 중에 목록·이전·다음·단계 막대로 이동하면 선택한 단계부터 자동으로 진행합니다. **일시정지** 상태에서 단계를 고르면 그 작업을 마친 모습에서 멈춥니다.
- 화면 안쪽 막대로 움직임을 앞뒤로 살펴보세요. **계속 재생**은 정지 지점에서 자동 진행을 재개합니다. **다시 보기**는 해당 단계부터 다시 재생합니다. 재생 속도는 2×, 0.5×, 1× 순으로 바뀝니다.
- **기초 단면**을 열면 설명을 위해 정지합니다. **계속 재생**은 단면을 닫고 공정으로 돌아갑니다. 20단계 이후에는 땅 아래 철근과 매입물을 관찰할 수 있습니다. 화면을 드래그하면 회전하고 휠이나 두 손가락으로 확대합니다. 훈련장 복귀 또는 Esc로 닫습니다.

| 단계 | 관찰 내용 |
| --- | --- |
| 1~4 | 풍황계, 시추봉과 코어 시료, 측량기와 말뚝, 진입로와 작업장 다짐 |
| 5~8 | 버킷 굴착, 덤프트럭 상차·운반·하차, 배수, 쇄석층, 버림콘크리트 |
| 9~15 | 피복 받침, 하부 철근 결속, 이동식 크레인과 앵커 케이지, 관로·접지, 상부 철근, 거푸집과 측량 |
| 16~20 | 믹서 진입, 펌프 호스 위치에 따른 타설면 변화, 진동 다짐, 중앙 받침부, 양생과 강도 확인, 탈형, 층별 되메우기 |
| 21~26 | 격자 붐 끝단 운반과 조립, 붐 세우기, 주·보조 크레인으로 타워 세 구간 세우기, 그라우트·앵커 긴장, 나셀 요 베어링 위치 조정과 볼트 체결 |
| 27~32 | 허브 설치, 운반차에서 날개를 들어 지상 조립, 지지대와 인양 빔, 세 날개 초기 고정과 최종 조임, 두 크레인으로 로터 세우기, 주축 결합과 검사 |
| 33~35 | 케이블과 집전 설비, 검사·보호 기능 시험, 시운전과 인계 |

### 발표용 전체 화면과 현장 전경

- [설명 패널을 접고 시작](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&screen=full) · [현장 전경으로 시작](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&screen=full&camera=wide)
- **전체 화면** 버튼이나 **F**를 누르면 설명을 접고 브라우저에 전체 화면 전환을 요청합니다. 지원하지 않는 환경에서는 현재 창을 채웁니다. 링크로 직접 열면 브라우저 도구 모음이 유지됩니다. **화면 복귀** 또는 **Esc**로 설명 패널을 다시 열 수 있습니다.
- **현장 전경**은 해당 공정의 기초와 장비, 부재를 함께 보도록 카메라를 넓게 잡습니다. 다음 단계에도 유지되며 드래그나 휠 조작으로 수동 시점으로 넘어갑니다. **자동 복귀** 또는 **전경 해제**로 세부 동작을 다시 따라갑니다. 패널을 접어도 단계 이동, 정지, 구간 이동이 가능합니다.
- 6단계에서는 수중 펌프와 침전조를 연결하는 배관, 16~17단계에서는 펌프 배관과 유압 실린더, 18단계에서는 양생 덮개와 기록계를 볼 수 있습니다. 21단계는 운반 모듈, 이동식 크레인과 조립 받침대, 23단계는 앵커 인장기와 펌프를 보여줍니다. 33~34단계의 주황선은 지중 배선을 투시하는 설명선이며 표시등은 교육용 진행 상태입니다.
- 장비의 형상과 기능은 [배수 펌프](https://www.tsurumi-global.com/products/Submersible_Pumps/detail/KTZ.php), [운반 모듈](https://www.goldhofer.com/fileadmin/user_upload/BRO_THP-SL-Family_EN.pdf), [이동식 크레인](https://www.liebherr.com/en-int/p/ltc105031-5387278), [믹서트럭](https://www-assets.liebherr.com/media/bu-media/lhbu-lmt/documents/truck-mixer/liebherr-truck-mixer-generation-05-en.pdf), [펌프차](https://precast.putzmeister.com/documents/20127/71252/M36-4%2BData%2BSheet%2BEN.pdf/2a810d14-d606-9a22-9793-e66143a8c5c1), [유압 공구](https://vault.enerpac.com/m/6e56b17fe9d91b15/original/Enerpac_Bolting_Tools_Catalog_E415e-1_EN-GB.pdf), [배전반](https://www.siemens.com/en-us/products/energy-systems/8djh/) 자료를 참고했습니다. 기종별 치수, 축 수와 붐 절수, 배관과 전기 계통은 시각 교육용으로 단순화했습니다. 모의 계기와 체결 순서로 현장 운전이나 안전 여부를 판단할 수 없습니다.
- 전체 화면, 전경, 이전·다음, 창 크기 변경과 복귀는 `python tests/construction_screen.py`로 확인합니다.

### 장비와 접합부를 가까이에서 보기

- [2단계 시추기](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=2)에서 궤도와 수평 지지대, 마스트를 따라 내려오는 회전 헤드, 코어 배럴과 유압 호스의 움직임을 확인합니다. 시료함은 별도로 채취한 시료의 예입니다. 장비는 [Geoprobe 7822DT](https://geoprobe.com/drilling-rigs/7822dt-drill-rig), [Liebherr 이동식 크레인](https://www.liebherr.com/en-us/mobile-and-crawler-cranes/mobile-cranes/ltm-mobile-cranes/ltm-1040-2-1-4407338), [HTM 904 믹서](https://www.liebherr.com/en-int/p/644576-5379125) 등의 구조를 참고했습니다. 운반 차대는 공용 교육 모형을 사용하고 붐의 관절 수와 작업 반경은 단순화했습니다.
- [26단계 나셀](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=26)에서 타워 상단과 요 베어링 사이가 닫히기 전에 대향 볼트와 나머지 볼트가 위치를 잡습니다. 이후 안착, 조임, 확인 표시와 인양구 회수 순서로 진행합니다.
- [28~30단계 날개](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=28)에서 기준선과 돌출 스터드를 피치 베어링 구멍에 맞추고 허브 안쪽에 와셔·너트를 설치합니다. 세 날개의 초기 고정이 모두 끝나야 최종 조임을 보여 줍니다.
- [32단계 로터](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=construction&step=32)에서 허브 스터드가 주축 플랜지로 들어갑니다. 인양 하중 유지 중 지정 부위를 먼저 고정하고 인양구 회수 이후 남은 부위까지 조여 검사 표시를 남깁니다.

**자동 시점**에서 같은 3D 부품만 분리해 확대합니다. 주황색은 정렬 기준, 노란 선은 검사 표시의 예입니다. 화면을 드래그하면 현장 전경의 수동 시점으로 돌아갑니다. 작업자와 회전 잠금·해제, 피치 조정, 장력 계측과 검사 승인은 일부 자막과 동작으로 요약했습니다. 모든 연결부는 기종별로 다르며 모형의 개수·비율·시간·표시와 하중 수치는 현장 작업에 사용할 수 없습니다. [GE 3MW 설치 교범](https://studylib.net/doc/26204171/installation-manual-3mw-dfig-xxhz-en-r02) 183~185쪽, 241~244쪽, 278~280쪽 및 [체결 기준](https://studylib.net/doc/26204173/bolt-torque-specification-3mw-xxhz-en) 2.4, 2.6, 2.7.1절을 참고했습니다.

측량기, 앵커 긴장 장치와 전기 시험반은 인물을 빼고 장비를 보여줍니다. 철근 결속, 콘크리트 다짐과 운전석에는 작업 동작을 보여주는 인물을 유지합니다. 같은 작업을 반복하는 구간은 한 지점을 대표로 보여줍니다. 굴착토 이송, 펌프 타설면과 검사 표시를 시각화한 것으로 실제 유동 해석이나 시험 성적을 나타내지 않습니다. 조립된 크레인의 본체와 다른 붐 구간은 미리 배치하며 마지막 구간의 연결을 보여줍니다. 모든 핀과 와이어의 설치, 작업자 이동, 안전 설비와 양중 절차 전체를 재현하지 않습니다.

공개 자료를 결합한 개념 모형입니다. 영광군 특정 단지의 설계도나 시공 지침으로 사용할 수 없습니다. 장비의 배치, 양중, 검사·접속 동작과 실제 작업 시간을 단순화했습니다. 지반과 기종에 따라 기초 형식과 조립 순서도 달라집니다.

- [Ballinla 풍력 사업 환경영향보고서, 기초 타설 및 다짐](https://projects.statkraft.ie/globalassets/0/.ie/0.-projects/4.-sid-sites/ballinla-wf-sid/eiar-v2/chapter-03-civil-engineering.pdf#page=20)
- [Liebherr LR 계열 격자 붐 하역·조립 사례](https://www-assets.liebherr.com/media/bu-media/lhbu-lwn/pdf/brochures/liebherr-brochure-lr-series-crawler-cranes-solutions-for-lifting-applications-13111393-en.pdf#page=43)
- [미국 에너지부, 육상 풍력 개발 및 시공](https://www.energy.gov/cmei/systems/windexchange/large-community-wind-handbook)
- [Gortloughra 풍력 사업 EIAR 2장, 중력식 기초 공정](https://www.pleanala.ie/publicaccess/EIAR-NIS/322743/Volume%20II%20-%20EIAR%20Main%20Text/2.%20EIAR%20Chapter%202%20-%20Project%20Description.pdf#page=12)
- [미국 에너지부 EIS-0438 §2.3.12, 타워와 나셀 설치](https://www.energy.gov/documents/eis-0438-deis-vol1-2012pdf-2#page=120)
- [Mammoet의 로터 인양 사례](https://www.mammoet.com/cases/first-wind-turbine-installations-in-australia-using-tower-cranes/)

## [영광군 육상 풍력 사고 대응 안내](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=yeonggwang)

첫 화면의 **영광군 사고 대응**에서 119 신고 예시, 상황실과 출동대의 확인 사항, 발전사와 영광소방서 업무 연락처, 근거 자료를 볼 수 있습니다. 긴급 신고는 119로 합니다. 발전사 업무 전화는 호기별 비상 직통번호로 확인된 번호가 아닙니다. 단지별 비상계획과 관할 기관의 최신 연락망을 우선하세요. 이 안내는 영광군의 공식 매뉴얼이 아닌 교육용 요약입니다.

**낙하 위험 예시**와 **로터 위험 구역**은 처음 열거나 처음으로 돌아오면 켜집니다. 지면 점선과 로터의 붉은 경계는 가상의 위험 범위이고 파란색은 나셀 후방 위치입니다. 접근 허가나 실제 통제 거리를 나타내지 않습니다. 장면을 가리는 시연과 내부 탐방에서는 표시를 잠시 숨깁니다.

## [실제 사고 사례](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=cases)

**교육 자료 → 실제 사고 사례 4건**에서 시작합니다. 3D 장면과 기록을 살펴보고 사례별 질문 세 개에 답합니다. 선택한 답에 따라 놓친 단서를 설명합니다.

| 사례 | 실제 기록과 교육용 각색 |
| --- | --- |
| [독일 그로스슈비소 • 2024.01.11](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=schwiesow) | [지역 보도](https://www.ostsee-zeitung.de/lokales/rostock-lk/unfall-auf-windrad-bei-guestrow-feuerwehr-seilt-verletzten-techniker-aus-130-metern-hoehe-ab-42GM3LSMRVFQTPLUAOLZGXLR3A.html)에는 약 130 m 높이의 나셀로 의료진이 승강기를 이용해 올라가고, 환자는 해치를 통해 바깥으로 내려온 것으로 나옵니다. |
| [미국 해노버 • 2012.12.14](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=hanover) | [소방지휘관 인터뷰](https://www.boston.com/uncategorized/noprimarytagmatch/2012/12/14/hanover-firefighters-rescue-worker-who-fell-24-feet-inside-wind-turbine/)에 나온 추락 거리 24 ft와 바닥 기준 환자 높이 40 ft를 구별합니다. |
| [경북 영덕 • 2026.03.23](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=yeongdeok) | [연합뉴스 후속 보도](https://www.yna.co.kr/amp/view/AKR20260324097400053)와 [강원소방본부 자료](https://fire.gwd.go.kr/fire/partici/partici_press/coverage?articleSeq=11132111)를 참고했습니다. 작업 인원과 대피 여부를 구분하고 블레이드 낙하와 산림 확산을 다룹니다. 사망 장면과 낙하 과정은 묘사하지 않습니다. |
| [호주 코딩턴 • 2023.08.27](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=codrington) | [빅토리아주 CFA 출동 기록](https://www.cfa.vic.gov.au/ArticleDocuments/556/Brigade-Magazine-Summer-2024.pdf#page=24)에 따른 기술자 대피, 지상 관측과 드론 정찰, 내부 확인을 비교합니다. 정찰 드론은 방수하지 않습니다. |

사례를 살펴볼 때 방수나 환자 이송은 재생하지 않습니다. 질문과 선택지, 현장 지형은 토의용으로 구성했습니다. 출처를 열 때만 인터넷 연결이 필요합니다.

[참고 기종 Vestas V100 일반사양서 §§ 5.2, 5.5](https://aeolian-dynamics.com.cy/wp-content/uploads/2022/10/0004-0153_V07-General-Specification-V100-1.8MW.pdf#page=22)는 크레인 해치를 대체 대피 경로로 설명합니다. 이 사실만으로 들것의 통과 여부를 판단할 수 없습니다.

검사는 `python tests/incidents.py`로 실행합니다. 사례 4건, 전원 차단 시연과 중도 종료, 방수·이송 비활성화, 화면 복구를 확인합니다.

## 화면과 마우스 조작

- 훈련장과 건설 화면에서 카메라가 지형 아래로 내려가지 않도록 실제로 그린 지표 높이에 맞춰 이동을 제한합니다. 기초 단면은 위에서 내려다볼 수 있습니다. `python tests/terrain.py`에서 오른쪽 드래그, 휠, 회전과 경사면의 높이를 확인합니다.

- [블레이드와 나셀 외장](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=rotor)과 [증속기 내부](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=gear)를 바로 열 수 있습니다.
- [나셀 근접 화면](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=shaft)에서 왼쪽 클릭으로 부품을 선택하고 **확대 보기**로 개별 화면을 엽니다. 선택한 부품 위에서도 왼쪽 드래그로 회전합니다. 클릭할 때 5픽셀 이내의 손 떨림은 회전에 반영하지 않습니다. 가까이서 이동키를 누르면 천천히 출발하고 손을 떼면 멈춥니다.
- 처음에는 **화면 설정 → 그래픽 · 최고**로 시작합니다. 이 버튼을 누르면 **균형**으로 바뀝니다. 선택은 저장소를 사용할 수 있는 브라우저에 기억됩니다. 화면이 느리면 균형을 선택하세요.
- 최고 화질은 화면 크기와 기기에 따라 해상도와 그림자 크기를 조절합니다. 부동소수점 렌더링을 지원하는 환경에서 근접 음영과 윤곽선 보정을 적용합니다. 소프트웨어 렌더링 환경에서는 실시간 그림자를 생략합니다.
- 날개의 형상과 적색 표시, 내부 기계 디테일과 주변 지형은 교육을 위한 가상 표현입니다.

## [화재 시 전원 차단 시연](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=electrical)

**교육 자료 → 화재 시 전원 차단 시연**에서 약 1분 10초간 진행됩니다. 화재 위치를 먼저 선택하면 해당 화점으로 시작합니다. 기본은 하부 전기실입니다. 전체 보기, 기본 시점, 일시 정지, 장면 반복, 다음 단계를 사용할 수 있습니다. 화면의 시간은 교육용 재생 시간입니다.

1. 지휘대가 화점을 살피고 소방대원이 통제선 밖에서 운영사에 전원 분리를 요청합니다.
2. 전기 담당자가 **발전기 밖 변전소 제어실**에서 단선도를 보고 01호기로 가는 두 회선의 차단기를 차례로 엽니다. V100 계열의 고압 개폐장치는 타워 바닥, 곧 발전기 안에 있어 화재 중에는 조작하러 들어가지 않습니다. 회선 두 개는 이해를 돕는 예입니다.
3. 전기팀이 변전소 특고압반 앞에서 회선마다 단로기를 열고 자물쇠와 꼬리표를 답니다. 이어 케이블의 변전소 쪽 끝(지점 A)에서 잔류전하를 방전하고 세 상을 하나씩 검전합니다. 개방 응답만으로 무전압을 판단하지 않으며, 발전기 안은 끝까지 미확인으로 남습니다.
4. **검전 불가 사례 보기**를 선택하면 지휘대가 통제를 유지하고 모의 방수로 넘어가지 않습니다. 정상 회신에서도 지휘대가 확인 범위를 구분합니다. 확인하지 못한 구간은 계속 충전 상태로 취급합니다. 이 모형은 특정 기종의 조작 순서나 실제 검전 작업을 재현하지 않습니다. [풍력 설비 잠금·표지 자료](https://www.osha.gov/green-jobs/wind-energy/lockout-tagout)도 함께 참고하세요.

원격 조작으로 대원 노출을 줄여도 [직사 물줄기와 지락 위험](https://www.rfs.nsw.gov.au/resources/publications/operational-procedures-and-guidelines/foundational/electrical-incidents)은 남습니다. [원격 방수포 제작사](https://www.hdfire.com/wp-content/uploads/2024/07/HD-311-Remote-Controlled-Monitor-VARUN-443.pdf#page=2)도 전기기기 방수 위험을 경고합니다. 특정 드론의 활선 방수 적합성은 검증하지 않았습니다.

[국내 전기작업 기준 제319조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1030668601), [온타리오 소방대원 풍력발전기 지침](https://www.ontario.ca/document/firefighter-guidance-notes/6-35-wind-turbines), [OSHA 풍력 전기 위험](https://www.osha.gov/green-jobs/wind-energy/electrical), [보폭전압과 접촉전압](https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926SubpartVAppC)을 참고했습니다. 실제 현장은 설비별 비상대응계획과 지휘부 지시 및 소속 기관의 절차를 따릅니다. 이 자료는 진입이나 방수를 승인하지 않습니다.

## [허브 회전부 확대](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=joint)

고정 나셀 덮개와 회전 플랜지의 틈, 블레이드 피치 베어링과 볼트 열을 확인하세요. 실제 기종의 공차를 나타내지 않습니다. `tests/menu.py`에서 한 바퀴를 10도 간격으로 검사합니다.

## 화재와 방수 시연

- [하부 전기실](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=base) · [나셀](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=fire) · [블레이드](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=blade) 화재는 전원 상태 미확인으로 시작합니다. **설명 보기**에서 전원 차단 시연을 열 수 있습니다.
- **현장 대응**에서 하부 화재는 **펌프차 모의 방수**, 나셀·블레이드 화재는 **드론 모의 방수**를 바로 선택합니다. 전원 차단 시연을 생략한 경우 전원 미확인과 감전 위험을 표시합니다. 장비 동작만 보여 주며 실제 방수 허가나 소화 성능을 뜻하지 않습니다.
- **전원 차단 시연**은 별도로 볼 수 있습니다. 시연을 마치고 **화점 격리 가정 후 장비 시연**을 누르면 격리 가정 상태에서 비교할 수 있습니다. 격리 가정을 해제하거나 화재 위치를 바꾸면 진행 중인 방수가 멈춥니다.
- **화재 진압**을 누르면 물이 닿은 뒤 불길이 서서히 줄고, 수증기와 옅은 연기를 거쳐 꺼집니다. 남은 불길은 안내 상자의 막대로 표시합니다. 도중에 멈추면 불길이 다시 커집니다. 꺼지는 데 걸리는 시간(24~32초)은 보기 쉽게 정한 값이며, 나셀과 날개의 불은 실제로 이렇게 끄기 어렵다는 안내가 함께 나옵니다.
- 하부 화재는 **펌프차**와 **파괴방수차** 가운데 고릅니다. 무인파괴방수차(로젠바우어 판터 6×6)는 아랫붐을 일으키고 윗붐을 앞으로 뻗은 뒤 물을 뿌리며, 붐 최대 높이가 19.5 m라 95 m 높이의 나셀에는 닿지 않습니다.
- **방수포 / 물줄기 전체 / 화점 확대**로 비교하고 **방수 종료**를 누르면 불꽃만 관찰할 수 있습니다. 같은 화재를 다시 선택하면 처음부터 재생합니다. **정상**으로 돌아가면 [펌프차 단독 시연](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=water)을 선택할 수 있습니다.
- 실제 비행 경로·압력·유량·열·풍향에 따른 도달 거리나 소화 성능을 계산하지 않습니다.
- Chrome과 Python용 Playwright가 설치된 환경에서 `python tests/effects.py`로 화점, 노즐 방향, 모의 방수와 전원 상태 표시, 종료와 화면 크기별 조작을 확인합니다.

## 화면을 비교할 때

- **정상 → 대원 체험**에서 리프트로 올라간 뒤 연결 사다리와 해치를 지나 나셀에 들어갑니다. 통로에서는 가까운 벽만 투명해집니다. 1인칭으로 바꾸면 외벽과 통로 폭을 다시 확인할 수 있습니다. 내려올 때는 상부 승강장에서 하부 사다리를 선택해 두 경로를 비교하세요.
- 리프트와 사다리는 배속으로 이동합니다. 체결, 운행 전 점검, 출입 통제 장치와 실제 탑승 절차는 생략했습니다. [GWO 서비스 리프트 교육](https://www.globalwindsafety.org/standards/service-lift-training-standard)과 [미국 OSHA 추락 위험 안내](https://www.osha.gov/green-jobs/wind-energy/falls)를 참고하세요.
- 화재 중에는 대원 체험과 내부 탐방이 잠깁니다. 차량 시점으로 바꿔도 화재 및 전원 상태가 유지됩니다. **낙하 위험 예시**의 점선과 차량 위치는 모형의 도식입니다. 현장 안전거리와 차량 배치 기준으로 사용하지 마세요.
- 해노버 사례의 주황색 선은 기록에 나온 환자 높이만 표시합니다. 교육 모형의 실제 발판 높이와 구분하세요.
- `python tests/site.py`로 발판과 리프트의 간섭, 문턱과 기초, 도로와 울타리, 드론과 연결선, 화재 전환 및 사고 장면 복구를 확인합니다.

## 수업에 쓰기 전에

전남광주소방 영광소방서 소방위 이은호가 개인 제작한 교육 보조자료입니다. 기관 공식 교재, 현장 지침 또는 실기 평가용 자료로 사용하지 마세요.

- **부품 구성**에서 5개 분류, 25개 항목을 펼칩니다. 확대 화면에서 좌우 화살표나 키보드 ← →로 이동하거나 **전체 목록**으로 원하는 부품을 고릅니다. **상위 부품**은 하위 부품에서 한 단계 위로, **확대 종료**는 원래 시점으로 돌아갑니다.
- **교육 자료 → 수업 안내와 한계**에 10분 수업 흐름과 확인 질문이 있습니다. 시점 메뉴는 화면이 좁아지면 하단 **시점** 버튼으로 접힙니다.
- 내부 통로, 리프트 탑승 인원, 해치와 장비는 가상 설정입니다. 표시된 거리, 색상, 정지 상태를 현장 판단에 사용할 수 없습니다. 각 현장의 운영사 비상대응계획과 승인된 절차를 확인하세요.
- 크롬 등 WebGL 2가 지원되는 브라우저에서 확인하세요. 인터넷 연결 없이 HTML 파일을 열어 실습할 수 있습니다. 참고 문헌 링크에는 인터넷이 필요합니다.

## 장비 바로 보기

[119 스타리아 구급차](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=van) · [영광2호 중형펌프차](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=pump) · [무인파괴방수차](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=crusher)


펌프차는 웹에서 직접 모델링했고 구급차와 들것은 Bob에서 만든 모델을 변환해 내장했습니다. 시뮬레이션 실행에 Bob 설치는 필요 없습니다.
차량과 장비는 국내 실차 사진을 참고해 단순화한 교육용 모델입니다. 실제 장비의 치수나 적재 가능 여부를 판정하는 용도로 사용할 수 없습니다.

## 구조대원과 환자

[소방관 얼굴 확대](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=portrait)

기존 Bob 장비에 [MakeHuman의 CC0 인체 모델과 체형 데이터](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md)에서 추출하고 가공한 머리 부분을 결합했습니다. 피부색과 눈, 머리카락은 코드로 표현합니다. 방화복은 팔꿈치와 무릎 굽힘, 어깨 각도, 보행 주기에 따라 미리 계산한 옷감의 형태를 섞어 표현합니다. 모바일에서는 옷감의 표면 분할 수를 줄입니다.

[소방대원 장비 확대](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=crew)

Bob으로 만든 관절별 모델을 공유합니다. 발뒤꿈치부터 앞꿈치까지 무게가 이동하는 동안 지지점을 유지하고, 각 발이 닿는 높이에 맞춰 골반과 무릎을 조정합니다. 들것 운반 중에는 세 대원의 이동 거리를 따로 계산합니다. 코너에서 가장 긴 경로를 걷는 대원에 맞춰 함께 감속하고, 양쪽 손잡이와 뒤쪽 손잡이에 맞춰 어깨와 팔꿈치를 굽힙니다.
방화복과 장구류는 [전남소방 훈련](https://www.nocutnews.co.kr/news/5729333)과 [국내 소방대원 훈련](https://mobile.newsis.com/view/NISX20240730_0002830480) 사진을 참고했습니다.

## 들것 하강을 제외한 이유

- **기본 리프트** 바닥의 대각선은 약 1.39로 모형의 바스켓 들것 길이 2.196보다 짧습니다. 정상 운행 여부와 관계없이 수평으로 실을 수 없습니다. 값은 모형 안의 상대 치수입니다.
- **타워와 나셀** 사이의 상부 통로는 0.98 × 0.92입니다. 나셀 바닥 해치에는 덮개만 표현했고 아래 외피가 막혀 있습니다. 실제 유효 개구부와 기울여 통과할 공간을 확인할 수 없습니다.
- **실제 설비**는 별도 검토가 필요합니다. [3S 서비스 리프트 예시](https://www.3sindustry.com/wp-content/uploads/2021/01/3S-Lift-Service-Lift.pdf#page=4)의 외형은 960 × 600 × 2,980 mm이고 [FERNO 71 바스켓 들것](https://www.ferno.com/getmedia/dc8cb9c5-f1ec-4b95-8f66-e76a7853641d/71-basket-series-0237-06.pdf?ext=.pdf#page=6) 길이는 약 2.18 m입니다. 이 제품들이 참고 기종에 설치됐다는 의미는 아닙니다. [G+ 지침](https://www.gplusoffshorewind.com/__data/assets/pdf_file/0010/633556/Work-at-Height-Guidelines-2nd-Edition-B31jk-web-version.pdf#page=31)은 발판의 리프트용 개구부를 활용할 경우 기울인 들것이 지날 공간 등을 살피도록 설명합니다. 이는 리프트에 들것을 싣는 것과 구별됩니다.

[기어박스 단면](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=gear)에서 고정 링과 유성 기어, 두 평행축 기어 쌍을 확인할 수 있습니다. [KHK의 인벌류트 곡선 설명](https://khkgears.net/new/gear_knowledge/gear-nomenclature/involute-curve.html)을 참고했습니다. 교육용 모형은 실제 설비와 톱니 수가 다릅니다. 형상 검사는 Node.js와 Shapely 2가 있는 환경에서 `python tests/gear_clearance.py`로 실행합니다.

접이식 이동형 들것은 [FERNO 35A 제품 안내서](https://www.ferno.com/getmedia/36ba8c8c-177c-45fd-aac9-17701a6c8865/product-guide_us_2022_v3.pdf#page=12)를 참고했습니다. 지상 이송 장면은 이후 활용을 위해 소스에 보관하며 일반 메뉴에 표시하지 않습니다.

## 충돌 판정

대원 체험과 보관 중인 지상 이송 장면에 [cannon-es 0.20.0](https://github.com/pmndrs/cannon-es)의 충돌 검사를 적용했습니다. 라이브러리와 MIT 라이선스가 HTML에 들어 있어 별도 설치 없이 실행됩니다.

- 대원과 들것의 이동 경로를 짧게 나눠 검사합니다. 들것이 회전할 때는 양 끝의 이동 거리도 반영합니다.
- 벽과 발판은 통과할 수 없습니다. 구급차 후문이 열려야 적재할 수 있습니다. 대원 체험에서는 장애물을 비스듬히 만나면 빈 방향으로 이동합니다.
- 신체와 설비를 단순한 충돌 상자로 표현하므로 손발이나 장비 끝이 일부 겹칠 수 있습니다. 이동은 프로그램이 제어하며 로프 장력, 장비 하중, 추락 시 충격은 계산하지 않습니다.

개발용 회귀 검사는 Chrome과 Python용 Playwright가 설치된 환경에서 `python tests/collisions.py`로 실행합니다. 고속 이동, 발판과 개구부, 후문 개폐, 기본 리프트와 들것의 치수, 지상 이송, 지붕 왕복을 확인합니다.


## 모형의 기준

- [블레이드 절개](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=wing)와 [허브 내부](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=hub)에서는 외피 일부를 걷어내 지지보와 유압 실린더, 축압기를 관찰합니다. 외부 화면에는 완전한 덮개가 표시됩니다. 블레이드 외피는 자체 근사 익형으로 구성했습니다.
- [나셀 지붕](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=roof)과 [냉각 회로](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=cooling)를 비교합니다. V07 2.16~2.20절에 따라 자연통풍식 지붕 수냉기, 증속기 오일 열교환기 두 곳, 유압장치와 컨버터의 병렬 회로를 표시합니다. 발전기는 공랭식입니다. 색상과 배관 경로는 설명을 위해 정했습니다.
- V07 2.4·2.9·2.11·4.1절을 참고해 피치에 의한 공력 제동과 고속축 기계식 제동을 구분했습니다. 디스크 뒤에는 복합재 커플링이 있습니다. 공칭 증속비 1:113과 별개로 화면에서는 맞물림이 보이도록 기어 수와 속도를 줄였습니다.
- V07 3.2~3.3절을 기준으로 건식 변압기와 피뢰기, 4심 고압 케이블과 하부 배전반을 연결했습니다. 5.4~5.5절의 하부 안전 발판과 사다리 휴식 발판을 추가했습니다. 출입 공간과 층간 거리는 확대된 인원, 장비에 맞춘 배치입니다.
- [미국 메인주 Bull Hill 입면도 5A](https://www11.maine.gov/dacf/lupc/projects/windpower/firstwind/blue_sky_east_bullhill/DP4886/Application/Ex1-7_Engineering.pdf#page=115)와 [Vestas의 1.8 MW 나셀 절개도](https://www.vestas.com/content/dam/vestas-com/global/en/sustainability/reports-and-ratings/lcas/LCA_V100-1_8MW_onshore_GridStreamer_version1_2011.pdf.coredownload.inline.pdf#page=80)를 참고했습니다. 센서 형태는 [Adelaide 1.8 MW 계열 도해 4.4-2](https://www.nexteraenergycanada.com/content/dam/neecanada/ca/en/pdf/adelaide-wind-energy-centre/original-esr-information/esr_adelaide_text.pdf#page=37)를 활용한 예시입니다.


[Vestas V100-1.8 MW 일반사양서 V07](https://aeolian-dynamics.com.cy/wp-content/uploads/2022/10/0004-0153_V07-General-Specification-V100-1.8MW.pdf)의 95 m 허브 높이 옵션과 지름 100 m 로터를 기준으로 구성했습니다. 나셀 뒤쪽의 변압기실과 타워 하부 배전·제어 설비를 구분했습니다.

내부 배치, 배관, 해치 위치, 부품 크기와 회전비는 설명을 위해 단순화했습니다. 해당 기종의 실제 인명 구조 절차는 현장별 승인 자료를 따르세요.

## 모바일 조작

- **대원 체험**에서는 **출입문으로 이동**을 눌러 타워 입구로 이동합니다. 문을 연 뒤 들어가면 리프트와 수직 사다리를 선택할 수 있습니다.
- 이동 중 화면을 밀어 주변을 살펴봐도 경로는 유지됩니다. **이동 멈추기**를 누르거나 왼쪽 스틱을 잡으면 직접 움직일 수 있습니다. **대원 체험**에서도 출입문, 지붕 사다리, 해치 등으로 이동할 수 있습니다.
- **이동 설정 → 모바일 이동 → 스틱만**을 선택하면 기존 조작 방식으로 돌아갑니다. 이때는 왼쪽 아래 빈 곳을 눌러도 스틱이 생깁니다. 선택한 방식은 같은 브라우저에 저장됩니다.
- **두 손가락**을 3D 화면에 대고 비틀면 좌우로 회전합니다. 벌리면 확대, 오므리면 축소됩니다. 두 동작을 동시에 할 수 있습니다. 1인칭에서는 시야 배율을, 3인칭에서는 카메라 거리를 조절합니다.
- **한 손가락**으로 화면을 밀면 상하좌우를 둘러볼 수 있습니다. **이동 설정 → 터치 감도**에서 미세, 낮음(기본), 보통 중 회전 감도를 선택하세요. **시점 맞춤**을 누르면 안내 방향과 기본 배율로 돌아옵니다.
- **대원 체험**에서 지상 점프 버튼은 문 앞에서 문 열기와 입장으로 바뀝니다. 사다리와 리프트에서는 스틱을 위아래로 밀거나 상승·하강 버튼을 누르세요.
- **부품**은 한 번 누른 다음 **확대 보기**를 누릅니다. 터치로 화면을 돌리는 동안은 부품이 분리되지 않습니다.

## 길 찾기와 시점

- **대원 체험** 상단에 다음 목적지와 방향이 표시됩니다. **시점 맞춤**을 누르거나 PC에서 **C**를 누르면 다음 구간 쪽으로 시점과 확대 비율을 맞춥니다. 이동은 직접 조작합니다. 화면을 돌리면 시점 맞춤이 멈춥니다.
- 바닥의 청록색 화살표를 따라 타워 출입문, 나셀의 지붕 사다리, 지붕의 상부 해치를 찾을 수 있습니다. 지붕에서 나셀로 내려온 뒤에는 승강장 계단까지 안내합니다. 거리는 모형에서 계산한 근삿값입니다.
- 상단의 **이동 설정** 아이콘에서 걷기 속도, 터치 감도, 바닥 경로 표시를 바꿀 수 있습니다. 브라우저에서 사이트 저장을 허용하면 다음 방문에도 적용됩니다.
- 화살표는 가상 설비 견학용입니다. 실제 현장의 구조·대피 경로와 다를 수 있습니다.

## 대원 체험

왼쪽 위 **대원 체험**을 누르면 회전이 멈춘 정상 설비에서 시작합니다. 실제 화재 중의 진입이나 승강기 사용 지침을 제공하지 않습니다.

1. 방향키 또는 W/A/S/D로 화면 기준 앞뒤·좌우로 이동하고 드래그나 Q/E로 시선을 돌립니다. V는 1·3인칭 전환입니다. 화면의 이동 버튼도 길게 누를 수 있습니다.
2. 출입문 정면에서 F로 문을 열고 W로 들어갑니다. F를 다시 눌러 입장할 수도 있습니다.
3. 하부 전기실에서 F로 리프트에 탑승하거나 R로 사다리를 잡습니다. 리프트가 다른 층에 있으면 자동으로 호출합니다.
4. F로 자동 상승과 정지를 전환합니다. 도중에 R로 하강하거나 방향을 바꿀 수 있습니다. W와 S를 누르고 있는 동안에는 수동으로 오르내립니다. Shift로 속도를 높일 수 있습니다.
5. 상부 승강장에서 **F · 연결 사다리**를 누르고 **W**를 길게 눌러 올라갑니다. 닫힌 해치 아래에서 자동으로 멈춥니다. **F · 해치 열기**를 누른 뒤 **W**를 다시 눌러 개구부를 지나 요 데크와 짧은 계단을 거쳐 나셀 통로로 들어갑니다. 시점은 그대로 유지됩니다.
6. 나셀에 진입한 직후 W로 후방 발전기와 지붕 사다리, S로 전방 주축과 허브 쪽으로 이동합니다. A/D로 기계 옆과 점검 공간을 걸어 볼 수 있습니다. R로 기계 단면을 확인합니다. 이때도 Q/E 또는 드래그로 시점을 돌릴 수 있습니다. 다시 R을 누르면 이전 통로 시점으로 돌아옵니다. 중앙 계단은 노란 선 바깥쪽으로 돌아가세요.
7. 후방 바닥의 노란 표시 앞에서 **F · 지붕 사다리**를 누르고 W로 오릅니다. 상부 해치 아래에서 멈추면 **F · 해치 열기**를 누릅니다. 완전히 열린 뒤 W를 다시 누르면 지붕으로 올라섭니다.
8. 지붕에서는 청록색 선을 따라 걸으며 지붕 수냉기, 초음파 풍향·풍속 센서와 허브 방향을 둘러봅니다. 해치 옆에서 R로 닫거나 F로 다시 엽니다. 열린 해치 옆에서 **F · 내려가기**를 선택하고 S로 내려갑니다. 해치 바로 아래에서 R로 닫고 다시 S로 내려옵니다.
9. 지붕 사다리 아래에서 **B · 승강장으로**를 누르거나 요 데크 입구에서 **F · 승강장으로**를 누릅니다. S로 내려오면 요 해치 아래에 멈춥니다. R로 닫고 다시 S로 승강장까지 내려옵니다.
10. 상부 승강장에서 B로 리프트, R로 하부 사다리를 선택하고 F로 내려갑니다. 하부에서 B로 실외로 나갑니다. Esc나 **종료**로 전경으로 돌아갑니다.

화면의 상승·하강 버튼으로도 이동할 수 있습니다. 닫힌 해치와 작동 중인 덮개는 통과할 수 없으며 열린 바닥 구멍, 고압 설비와 지붕 가장자리의 보행은 제한됩니다. 이는 체험을 위한 이동 규칙입니다.

### 지붕 출입 구조

[V100-1.8 MW 일반사양서 2.15절](https://aeolian-dynamics.com.cy/wp-content/uploads/2022/10/0004-0153_V07-General-Specification-V100-1.8MW.pdf#page=10)은 유리섬유 외피와 풍향·풍속 센서, 안팎에서 여는 지붕 채광창, 바닥 인양구 및 후방 발전기·변압기 배치를 설명합니다. 후방 접이식 사다리의 형태는 [다른 용량인 V100-2.75 MW와 V90-3.0 MW 자료 14.2절 사진 8](https://docs.wind-watch.org/vestasv90-100_safetymanual.pdf#page=19)을 참고했습니다.

대원 체험에서는 지붕 출입구 한 곳만 조작할 수 있습니다. 체험용 사다리와 채광창의 위치·크기, 힌지 방향, 고정 장치, 바닥 표시와 센서 배치는 교육용 추정입니다. 내부 통로와 지붕 폭을 넓혀 대원을 따라 볼 수 있게 했습니다. 화면의 높이는 모형 환산값입니다.

### 나셀 지붕에서 낙하산이나 로프로 내려가는 가상 체험

대원 체험에서 지붕에 올라 해치 작동이 끝나면 화면 아래에 **P · 낙하산**과 **G · 로프**가 나옵니다. 고르면 가장자리까지 자동으로 걸어가고 3인칭으로 하강합니다. 두 경로와 장비 배치는 체험을 위해 만든 가상 연출입니다. 실제 풍력발전기 대피나 로프 구조 교육에 사용하지 마세요.

- ↑/↓ 또는 W/S로 속도를 바꿉니다. 낙하산은 ←/→ 또는 A/D로 좌우 이동도 가능합니다.
- F는 일시 정지와 재개, Q/E 또는 화면 드래그는 시점 회전입니다.
- 하강 중이나 착지 직후 B를 누르면 지붕에서 다시 시작합니다. 착지 후 방향키로 걸으면 타워 입구로 돌아갈 수 있습니다.

### 장면 전환을 부드럽게 하는 방법

- 켜진 점조명의 개수가 바뀌면 모든 재질의 셰이더를 다시 만들어야 해서 몇 초씩 멈춥니다. 그래서 장면에는 조명 자리 6개만 두고, 원래 조명은 그리기 직전에 값만 넘깁니다. 점조명을 새로 만들 때는 `lampSource()`로 감싸세요.
- 첫 화면이 나온 뒤 투시, 내부, 대원 체험, 변전소 방의 셰이더와 모형을 조금씩 미리 준비합니다.
- `python tests/smooth.py`로 장면을 바꿀 때 새로 만드는 것이 없는지, 지붕에서 낙하산과 로프로 내려오는지 확인합니다.

### 소방대원 모델 참고 자료

[국내 특수방화복 제품 사진 79쪽](https://cdn.okta.net/uploads/3_OKTAMALL_PTT_REAL.pdf#page=79), [전남소방본부 소방장비규격서](https://www.g2b.go.kr/pn/pnp/pnpe/UntyAtchFile/downloadFile.do?bidPbancNo=R26BK01509957&bidPbancOrd=000&fileSeq=3&fileType=&prcmBsneSeCd=01), [한컴라이프케어 공기호흡기](https://www.hancomlifecare.com/user/product/detail.do?prctSeq=1&searchCat1Cd=3)를 참고했습니다. 방화복 반사띠, 형광색 헬멧과 랜턴, 면체, 공기통과 고정 장치 등을 조합한 3D 모델입니다. 제조사별 장비의 색과 치수에는 차이가 있습니다.

### 상부 연결 구조의 근거와 한계

[V100 사양서 5.1절](https://aeolian-dynamics.com.cy/wp-content/uploads/2022/10/0004-0153_V07-General-Specification-V100-1.8MW.pdf#page=21)에서 확인한 범위는 타워 상부 승강장까지의 사다리·서비스 리프트와 승강장에서 나셀로 이어지는 사다리입니다. [Vestas 다른 육상 기종의 단면도](https://www.uvp-verbund.de/documents-ige-ng/igc_mv/760B6EDD-0031-459D-8F73-AB4320817E8B/16.1.3.1%23Evacuation%2C%20escape%20-%20rescue%20instruction_.pdf#page=18) 그림 7.7과 7.11을 참고해 회전부 발판인 요 데크, 출입 해치와 상부의 짧은 계단을 구성했습니다. 이 해치는 기존 구조 시나리오의 지붕·인양 해치와 별개입니다.

해치 치수와 열리는 방향, 발판 간격, 기계 배치, 손발의 동작과 이동 속도는 교육용으로 재구성했습니다. 시야 확보를 위해 나셀 통로를 넓히고 3인칭에서는 카메라 쪽 벽과 난간 일부를 절개해 보여줍니다.

## 출동 차량과 전력 케이블

- **영광2호**는 영광소방서가 2021년에 공개한 [중형펌프차 일일점검](https://www.youtube.com/watch?v=m9QjxjxzIaI&t=50s)과 [주간점검](https://www.youtube.com/watch?v=35o5g4EfX4A) 자료를 참고했습니다. 2020년식 진화이앤씨 특장 차량으로 영상 설명에 물탱크 3,000 L와 폼탱크 200 L가 명시되어 있습니다. 당시 전면 홍보문과 두 줄 반사띠, 측면 셔터 및 후면 사다리를 재구성했습니다. 소속 표기와 번호판은 교육용이며, 지붕 방수포와 부품 보기의 펌프 조작반, 실내 좌석과 공기호흡기, 지붕의 사다리와 흡수관은 가상 배치입니다.
- **무인파괴방수차**는 로젠바우어 판터 6×6에 굴절 붐과 파괴노즐을 단 차량입니다. 앞모습은 제공받은 2019년식 인천공항 차량 사진을, 옆과 뒤, 붐은 같은 기종인 [경남소방](https://www.youtube.com/watch?v=78UVhr8VSTI)과 [부산소방](https://www.youtube.com/watch?v=FUBQ5txxYKI), [울산소방 보도](https://www.youtube.com/watch?v=O_ouGFGqS7A) 영상을 참고했습니다. 길이 11.87 m, 폭 3.0 m, 붐 최대 높이 19.5 m는 경남소방 영상 자막의 값입니다. 소속 글자와 번호판은 교육용이며, 실제 차량의 축 수와 장비 구성은 확인하지 못했습니다. 수납함 나눔과 실내, 등화 배치는 영상을 보고 단순화했습니다.
- 두 소방차에는 틈새 그늘 지도와 주변 풍경 반사를 씁니다. 반사는 첫 화면 뒤와 시간대를 바꿀 때 한 번씩 나누어 만들며, 휴대폰과 소프트웨어 렌더링에서는 하늘 반사만 씁니다. `python tests/vehicles.py`로 유리, 바퀴 높이, 그늘 지도와 반사를 확인합니다.
- **구급차**와 **환자실**은 [현대 스타리아 카탈로그](https://autocatalogarchive.com/wp-content/uploads/2024/06/Hyundai-Staria-2024-KR.pdf#page=18)의 소방특수구급차를 참고했습니다. 시연에서는 접이식 이동형 들것과 보행자를 위한 환자실 통로를 표현했습니다. 전남광주소방 표기는 교육용이며 특정 보유 차량의 실측 복제는 아닙니다.
- [허브와 주축 연결부](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=coupling)에서 외부와 투시를 바꿔 보세요. 허브 앞 덮개만 열려 주축과 연결판, 세 날개 받침이 보입니다. 각 부품은 교육용으로 단순화했습니다.
- **투시**에서는 시점을 돌리면 보는 쪽의 타워·나셀·허브와 기계 외함이 열립니다. 반대편 외피와 블레이드 세 장은 불투명하게 유지됩니다. 로터를 켜면 유성기어, 평행축 기어, 발전기 회전자가 함께 움직입니다. 회전비는 설명용입니다. 나셀 아래의 4심 고압 케이블은 요 링과 회전 여유 루프를 지나 타워 뒤편의 하부 배전반까지 이어집니다.

## 조작

- 라벨은 첫 화면과 초기화 후 켜집니다. 하단 **화면 설정 → 부품 라벨**에서 바꿀 수 있습니다.
- 모바일에서는 왼쪽 아래 **이동 패드**가 기본으로 표시됩니다. 원형 패드를 끌어 이동하고 ▲·▼를 길게 눌러 높이를 바꾸세요. **화면 설정 → 이동 패드**에서 켜거나 끌 수 있습니다.
- PC에서는 왼쪽 **조작키**의 이동 버튼을 길게 누르세요. 이동 패드를 켜면 대원 체험에서도 스틱을 쓸 수 있습니다.
- 하단 **내부 탐방**에서 주축, 증속기, 발전기, 변압기, 요 장치, 타워, 전기실, 냉각 회로를 선택하거나 화살표로 순서대로 살펴봅니다.
- 하단 **해치**를 누르면 바닥 해치가 보이고 한 번 더 누르면 지붕이 보입니다.

- W/A/S/D: 화면이 보는 방향으로 이동 (W는 시선 방향 직진)
- Shift: 빠르게, Q: 하강, E: 상승
- 왼쪽 드래그로 회전하고 오른쪽 드래그로 화면을 옮깁니다. 휠로 확대합니다.
- 이동키와 왼쪽 드래그를 함께 쓰면 현재 위치에서 시선이 바뀝니다. Shift로 가속 중에도 같은 방식으로 회전합니다.
- 부품을 클릭한 뒤 **확대 보기** 버튼을 눌러 개별 화면을 엽니다.

## 시연 순서

1. 하단에서 [나셀](https://serotonin-1207.github.io/wind-turbine-3d-rescue/?view=xray)이나 타워를 고르면 투시로 열립니다. 화면을 돌려 내부를 살펴본 뒤 같은 위치에서 외부와 투시를 전환해 보세요.
2. 화재 위치를 바꿔 화점과 주변 전기설비를 살펴봅니다.
3. **교육 자료 → 화재 시 전원 차단 시연**에서 담당자별 행동을 확인하고 무전 보고를 연습합니다.
4. 정상 화면에서 **대원 체험**을 열어 출입문과 이동 경로를 찾아봅니다.
5. 처음으로(↺)를 누르면 시나리오와 카메라가 초기화됩니다.

교육 자료에서 참고 출처를 확인할 수 있습니다. 하단 **현장 대응**에서 위험 구역과 가상 장비 시연을, **화면 설정**에서 라벨과 이동 패드를 선택합니다.

## 내용

- 외부·투시 보기, 나셀·타워 내부 부품
- 나셀·하부 전기실·블레이드 화재 시나리오
- 화재 시 전원 차단 시연과 실제 사고 사례 4건
- 대원 체험과 내부 동선 탐방

거리·소요 시간·장비 동작을 단순화한 교육용 모형입니다. 현장 판단에는 기종별 도면과 비상대응계획, 담당 기관의 안전 절차를 적용하세요.
