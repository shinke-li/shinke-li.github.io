#!/usr/bin/env python3
"""Rebuilds site/assets/fonts/ with only the glyphs and weights this site sets.

Run it after adding Chinese text with new characters; until then those show in the reader's system font:

    pip install fonttools brotli
    python3 scripts/subset-fonts.py Inter.ttf Quicksand.ttf NotoSansSC.ttf

The three variable fonts come from https://github.com/google/fonts (ofl/inter, ofl/quicksand, ofl/notosanssc);
the "latin-wght-normal" files of Fontsource work as well.
"""
import re
import sys
from pathlib import Path

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SITE = Path(__file__).resolve().parent.parent / 'site'

# All the Chinese on English pages and 404.html; also listed as unicode-range in style.css.
CORE = set('李欣科中文页面未找到主')
LATIN = {chr(c) for c in [*range(0x20, 0x7F), *range(0xA0, 0x100)]} | set('–—‘’“”†•…→−')


def build(source, name, characters, weights):
    font = TTFont(source)
    options = Options()
    options.layout_features = ['kern', 'mark', 'mkmk', 'ccmp', 'locl', 'calt']
    subsetter = Subsetter(options)
    subsetter.populate(text=''.join(characters))
    # Glyphs first: narrowing the weights of the whole Noto file would take minutes.
    subsetter.subset(font)
    axes = {'wght': weights}
    if 'opsz' in {axis.axisTag for axis in font['fvar'].axes}:
        axes['opsz'] = 14
    instancer.instantiateVariableFont(font, axes, inplace=True)
    font.flavor = 'woff2'
    target = SITE / 'assets/fonts' / name
    font.save(target)
    print(f'{name}: {len(characters)} characters, {target.stat().st_size / 1024:.1f} KB')


if __name__ == '__main__':
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    inter, quicksand, noto = sys.argv[1:]
    chinese = set(re.findall(r'[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]', (SITE / 'zh/index.html').read_text(encoding='utf-8')))
    build(inter, 'inter.woff2', LATIN, (400, 700))
    build(quicksand, 'quicksand.woff2', LATIN, (500, 700))
    build(noto, 'noto-sans-sc-core.woff2', CORE, (400, 700))
    build(noto, 'noto-sans-sc-site.woff2', chinese | CORE, (400, 700))
