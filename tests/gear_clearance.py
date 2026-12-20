"""Sample the transverse tooth outlines used by the model. Requires Node and Shapely 2."""
import json
import math
from pathlib import Path
import subprocess

from shapely.affinity import rotate, translate
from shapely.geometry import Polygon

source = (Path(__file__).resolve().parents[1] / 'index.html').read_text('utf8')
profile = source[source.index('function toothProfile'):source.index('function gearSolid')]
js = 'var THREE={Vector2:function(x,y){return [x,y]}};' + profile + """
console.log(JSON.stringify([[.35,18,false],[1.05,54,true],
  [.84*28/43,28,false],[.84*15/43,15,false],[.54,27,false],[.30,15,false]]
  .map(x=>toothProfile(...x))))
"""
planet, ring, first, intermediate, second, output = map(
    Polygon, json.loads(subprocess.check_output(['node', '-e', js])))


def turn(shape, angle):
    return rotate(shape, angle, origin=(0, 0), use_radians=True)


# Opposite helices shift the starting phase along the face. Sweep one full pitch.
for left, right, spacing, n, m in [(planet, planet, .7, 18, 18),
                                    (first, intermediate, .84, 28, 15),
                                    (second, output, .84, 27, 15)]:
    for j in range(181):
        phase = 2 * math.pi * j / 180
        a = turn(left, phase / n)
        b = translate(turn(right, math.pi + (math.pi - phase) / m), spacing, 0)
        assert a.disjoint(b), (n, m, j)

# In the carrier frame the planet and ring turn in the same direction.
for j in range(120):
    phase = math.pi + 2 * math.pi * j / 120
    gap = turn(ring, phase / 54)
    wheel = translate(turn(planet, phase / 18), .7, 0)
    assert gap.contains(wheel), j
print('PASS: three external mesh pairs and internal ring across 663 cross sections')
