"""Builds fonts/zevhei-tc.woff2 from ZevHei TC, keeping only the characters the site uses.

Needs fonttools and brotli:  pip install fonttools brotli
Run again after adding text to the site:  python scripts/subset-fonts.py [path-to-source.ttf]
ZevHei TC is licensed under the SIL Open Font License 1.1; the notice stays in the font's name table.
"""
import glob
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
SOURCE = Path(sys.argv[1] if len(sys.argv) > 1 else 'C:/Windows/Fonts/ZevHeiTC-N-VF-ExtraLight.ttf')
OUTPUT = ROOT / 'fonts' / 'zevhei-tc.woff2'
PATTERNS = ['index.html', 'home-zh.html', 'pages/**/*.html', 'content/**/*.js', 'content/*.csv',
            'templates/*.js', 'utility/*.js', 'components/**/*.js']

# basic Latin, Latin-1, general punctuation, arrows, CJK punctuation and full-width forms
chars = {chr(c) for a, b in [(0x20, 0x7E), (0xA0, 0xFF), (0x2010, 0x205E), (0x2190, 0x2199),
                             (0x3000, 0x303F), (0xFF01, 0xFF5E)] for c in range(a, b + 1)}
for pattern in PATTERNS:
    for name in glob.glob(str(ROOT / pattern), recursive=True):
        if not name.endswith('.min.js'):
            chars.update(Path(name).read_text(encoding='utf-8'))

font = TTFont(SOURCE)
# keep only the axis ranges the site uses; ideographic spacing stays at its default
font = instancer.instantiateVariableFont(font, {'wght': (300, 400, 800), 'wdth': (80, 100, 115), 'IDSP': 0})
options = subset.Options()
options.flavor = 'woff2'
options.name_IDs = ['*']
options.name_languages = ['*']
options.layout_features = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'tnum', 'pnum', 'case', 'mark', 'mkmk']
subsetter = subset.Subsetter(options)
subsetter.populate(unicodes=[ord(c) for c in chars if c.isprintable()])
subsetter.subset(font)
OUTPUT.parent.mkdir(exist_ok=True)
subset.save_font(font, OUTPUT, options)
print(f'{OUTPUT.relative_to(ROOT)}: {len(font.getBestCmap())} characters, {OUTPUT.stat().st_size / 1024:.0f} KB')
