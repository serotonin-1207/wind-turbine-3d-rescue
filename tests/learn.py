"""시작 화면, 사용법, 학습 과정, 문제, 용어 사전, 활동지와 시간대 검사. 실행: python tests/learn.py"""
import re
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
HTML = (ROOT / 'index.html').read_text(encoding='utf-8')
SIZES = [(1600, 900), (1280, 720), (820, 1180), (390, 844), (360, 640), (844, 390)]

FLOW = """async () => {
  const W = Wind3D, $ = q => document.querySelector(q), need = (v, m) => { if (!v) throw Error(m); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  need($('#welcome').open, '첫 접속에 시작 화면이 열려야 합니다');
  $('#wSkip').click(); need(localStorage.getItem('wind.welcome') === 'skip', '건너뛰기 저장');
  $('#wCoach').click(); need(!$('#coach').hidden && !$('#welcome').open, '사용법 시작');
  let guard = 0;
  while (!$('#coach').hidden && guard++ < 12) {
    const c = $('#coachCard').getBoundingClientRect();
    need(c.left >= 0 && c.top >= 0 && c.right <= innerWidth + 1 && c.bottom <= innerHeight + 1, '사용법 카드가 화면 밖 ' + guard);
    $('#coachCard [data-c=next]').click();
  }
  need(guard === 7, '사용법은 7단계: ' + guard);
  $('#learnTab').click(); need($('#hub').open && document.querySelectorAll('.hUnit').length === 7, '6단원과 종합 평가');
  $('#hub [data-unit="0"]').click();
  need(document.body.classList.contains('in-lesson') && W.camera.view.enabled, '3D 중심 이동');
  // 여섯 단원을 끝까지 풀어 본다. 첫 문제는 일부러 틀린다.
  let steps = 0;
  for (let u = 0; u < 6; u++) {
    while (W.learn.state.mode === 'unit') {
      steps++;
      const h = $('#lessonTitle'); need(h && h.textContent, '단계 제목');
      need($('.lBody').scrollWidth <= $('.lBody').clientWidth + 1, '가로 넘침 ' + h.textContent);
      await wait(20); $('#lesson [data-l=next]').click();
    }
    need($('#labels').style.display === 'none', '문제에서는 이름표를 숨긴다');
    for (let n = 0; W.learn.state.mode === 'quiz'; n++) {
      const s = W.learn.state, k = s.set[s.q].k;
      need($('#lesson [data-l=next]').disabled, '답을 고르기 전에는 넘어갈 수 없다');
      $(`#lesson [data-a="${n ? k : (k + 1) % 3}"]`).click();
      need($('.lOpt.right') && $('.lWhy'), '정답과 해설'); $('#lesson [data-l=next]').click();
    }
    need($('.lScore').textContent === '2 / 3', '점수 ' + $('.lScore').textContent);
    $('#lesson .lMain').click();
  }
  need(steps === 27, '전체 단계 ' + steps);
  need(W.learn.state.mode === 'final' && W.learn.state.set.length === 12, '종합 평가 12문제');
  while (W.learn.state.mode === 'final') { $(`#lesson [data-a="${W.learn.state.set[W.learn.state.q].k}"]`).click(); $('#lesson [data-l=next]').click(); }
  need($('.lScore').textContent === '12 / 12', '종합 점수');
  need($('#learnCount').textContent === '6/6', '상단 진도');
  $('#lesson [data-l=close]').click();
  need(!document.body.classList.contains('in-lesson') && W.scenario === 'none', '학습 종료 후 원래 화면');
  need(!W.camera.view || !W.camera.view.enabled, '3D 중심 복귀');
  // 다른 기능에 다녀온 뒤 이어서 배우기
  W.learn.start(3, 3); $('[data-link=electric]').click();
  need(document.body.classList.contains('in-case') && !$('#learnBack').hidden, '전원 차단 시연 연결');
  return true;
}"""

REST = """async () => {
  const W = Wind3D, $ = q => document.querySelector(q), need = (v, m) => { if (!v) throw Error(m); };
  need(!$('#welcome').open, '건너뛰기를 고르면 열리지 않는다');
  W.learn.words(); $('#wordFind').value = '전압'; $('#wordFind').oninput();
  need(document.querySelectorAll('.word').length >= 3, '용어 찾기');
  $('#wordFind').value = '없는낱말'; $('#wordFind').oninput(); need($('#wordCount').textContent.includes('없습니다'), '빈 결과 안내');
  $('#words').close();
  for (const d of ['dusk', 'night', 'day']) {
    $(`[data-day=${d}]`).click(); await new Promise(r => setTimeout(r, 120));
    need(W.dayTime === d && $(`[data-day=${d}]`).classList.contains('on'), '시간대 ' + d);
  }
  W.learn.welcome(); need($('#welcome').open, '처음 화면 다시 보기'); $('#welcome').getAnimations().forEach(a => a.finish());
  const r = $('#welcome').getBoundingClientRect(); need(r.left >= 0 && r.right <= innerWidth + 1 && r.top >= 0 && r.bottom <= innerHeight + 1, '시작 화면 크기 ' + [innerWidth, innerHeight, r.left, r.top, r.right, r.bottom]);
  $('#welcome').close();
  const t = $('#learnTab').getBoundingClientRect(); need(t.width > 20 && t.left >= 0 && t.right <= innerWidth, '학습 버튼');
  for (const b of document.querySelectorAll('#topbar button')) {
    if (b === $('#learnTab')) continue; const q = b.getBoundingClientRect(); if (!q.width) continue;
    need(q.right <= t.left + 1 || q.left >= t.right - 1 || q.bottom <= t.top + 1 || q.top >= t.bottom - 1, '상단 버튼 겹침 ' + b.textContent.trim());
  }
  return true;
}"""


def ready(page, errors):
    for _ in range(240):
        assert not errors, errors
        if page.evaluate("!!window.Wind3D && !document.getElementById('loading')"):
            return
        page.wait_for_timeout(250)
    raise AssertionError('3D 준비 시간 초과')


def main():
    subprocess.run([sys.executable, str(ROOT / 'tools' / 'build.py'), '--check'], check=True)
    assert HTML.count('animate();\n})();') == 1
    assert not re.search(r'<(script|link)[^>]+(src|href)="https?:', HTML), '외부 스크립트 없이 실행되어야 합니다'
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        context = browser.new_context(viewport={'width': 1280, 'height': 720})
        context.route('https://localhost/index.html', lambda r: r.fulfill(body=HTML, content_type='text/html; charset=utf-8'))
        context.add_init_script("localStorage.getItem('wind.render')||localStorage.setItem('wind.render','balanced')")
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('https://localhost/index.html', wait_until='commit')
        ready(page, errors)
        page.wait_for_timeout(300)
        page.evaluate(FLOW)
        page.goto('https://localhost/index.html', wait_until='commit')
        ready(page, errors)
        for width, height in SIZES:
            page.set_viewport_size({'width': width, 'height': height})
            page.wait_for_timeout(150)
            page.evaluate(REST)
        # 단원마다 활동지와 정답지가 A4 한 쪽에 들어가야 한다
        page.evaluate("window.print=()=>{};document.getElementById('sheetMenu').click();document.querySelector('[data-sheet=\"-1\"]').click()")
        for kind in ('student', 'answer'):
            page.evaluate("k=>{const d=document.getElementById('sheets');if(!d.open)d.showModal();document.querySelector(`[data-print=${k}]`).click()}", kind)
            page.wait_for_timeout(120)
            pdf = page.pdf(prefer_css_page_size=True, path=str(Path(sys.argv[1]) / f'{kind}.pdf') if len(sys.argv) > 1 else None)
            pages = len(re.findall(rb'/Type\s*/Page\b', pdf))
            assert pages == 6, f'{kind} 인쇄 쪽수 {pages}'
        assert not errors, errors
        browser.close()
    print('learn: 시작 화면, 사용법, 27단계, 30문제, 용어, 활동지, 시간대, 화면 6종 통과')


if __name__ == '__main__':
    main()
