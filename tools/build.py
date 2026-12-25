"""src/의 학습 과정 원본을 index.html의 표시 구간에 넣는다. 실행: python tools/build.py [--check]"""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / 'index.html'


def read(name):
    return (ROOT / 'src' / name).read_text(encoding='utf-8').replace('\r\n', '\n').strip()


def build(page):
    parts = {
        'learn-css': '<style>\n' + read('learn.css') + '\n</style>',
        'learn-html': read('learn.html'),
        'learn-js': '<script>\n(function(){\n"use strict";\n' + read('content.js') + '\n' + read('learn.js') + '\n})();\n</script>',
    }
    for name, text in parts.items():
        pattern = re.compile(f'<!-- {name}:start -->.*?<!-- {name}:end -->', re.S)
        block = f'<!-- {name}:start -->\n{text}\n<!-- {name}:end -->'
        page, count = pattern.subn(lambda _: block, page)
        assert count == 1, f'{name} 표시 구간은 하나여야 합니다: {count}'
    # 3D 본체 안에 들어가는 코드
    for name, file in (('gfx-people', 'people.js'), ('gfx-fire', 'fire.js'), ('gfx-surface', 'graphics.js'), ('gfx-cars', 'cars.js'), ('gfx-crusher', 'crusher.js'), ('gfx-yard', 'yard.js'), ('gfx-electric', 'electric.js'), ('gfx-sound', 'sound.js')):
        pattern = re.compile(rf'/\* {name}:start \*/.*?/\* {name}:end \*/', re.S)
        block = f'/* {name}:start */\n{read(file)}\n/* {name}:end */'
        page, count = pattern.subn(lambda _: block, page)
        assert count == 1, f'{name} 표시 구간은 하나여야 합니다: {count}'
    return page


if __name__ == '__main__':
    old = PAGE.read_text(encoding='utf-8')
    new = build(old)
    if '--check' in sys.argv:
        sys.exit(0 if old == new else 'index.html이 src/와 다릅니다. python tools/build.py를 실행하세요.')
    PAGE.write_text(new, encoding='utf-8', newline='\n')
    print('index.html 갱신', round(len(new.encode()) / 1e6, 1), 'MB')
