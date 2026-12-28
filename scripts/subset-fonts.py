#!/usr/bin/env python3
"""Rebuilds src/fonts/ with only the glyphs and weights this site sets.

Run it after adding Chinese text with new characters (`npm test` lists any that are missing;
until then they fall back to the reader's system font):

    pip install fonttools brotli
    npm ci
    python3 scripts/subset-fonts.py NotoSansSC[wght].ttf

The Noto file comes from https://github.com/google/fonts/tree/main/ofl/notosanssc.
"""
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/fonts'
SOURCES = ROOT / 'node_modules/@fontsource-variable'

# Everything Chinese that English pages show: the alias and its seal, the language button and the 404 page.
CORE = set('李欣科中文页面未找到主')
LATIN = {chr(c) for c in [*range(0x20, 0x7F), *range(0xA0, 0x100)]} | set('–—‘’“”†‡•…→−')


def build(source, name, characters, weights):
    font = TTFont(source)
    options = Options()
    options.layout_features = ['kern', 'mark', 'mkmk', 'ccmp', 'locl', 'calt']
    subsetter = Subsetter(options)
    subsetter.populate(text=''.join(characters))
    # Glyphs first: narrowing the weights of the whole Noto file would take minutes.
    subsetter.subset(font)
    instancer.instantiateVariableFont(font, {'wght': weights}, inplace=True)
    font.flavor = 'woff2'
    font.save(OUT / name)
    return f'{name}: {len(characters)} characters, {(OUT / name).stat().st_size / 1024:.1f} KB'


def site_characters():
    files = [*(ROOT / 'data').glob('*.json'), *(ROOT / 'src').rglob('*.vue'), *(ROOT / 'src').rglob('*.js')]
    text = ''.join(file.read_text(encoding='utf-8') for file in files)
    return set(re.findall(r'[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]', text))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    OUT.mkdir(exist_ok=True)
    noto = sys.argv[1]
    chinese = site_characters() | CORE
    (OUT / 'characters.txt').write_text(''.join(sorted(chinese)) + '\n', encoding='utf-8')
    jobs = [
        (noto, 'noto-sans-sc-core.woff2', CORE, (400, 700)),
        (noto, 'noto-sans-sc-site.woff2', chinese, (400, 700)),
        (SOURCES / 'manrope/files/manrope-latin-wght-normal.woff2', 'manrope.woff2', LATIN, (200, 700)),
        (SOURCES / 'inter/files/inter-latin-wght-normal.woff2', 'inter.woff2', LATIN, (400, 600)),
        (SOURCES / 'jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2', 'jetbrains-mono.woff2', LATIN, 400),
    ]
    with ProcessPoolExecutor() as pool:
        for line in pool.map(build, *zip(*jobs)):
            print(line)
