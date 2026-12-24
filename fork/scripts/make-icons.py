"""Renders every app icon in fork/assets from the logos in src/fork/brand/marks.json.

Needs cairosvg. Run from the repository root after changing a logo.
"""
import json
import os

import cairosvg

BURGUNDY = '#A4083C'
DEFAULT = 'emu'
MARKS = json.load(open('src/fork/brand/marks.json'))


def render(mark, path, size, scale, color='#FFFFFF', background=None):
    """`scale` is how much of the canvas the logo's 100x100 box takes up."""
    logo = MARKS[mark]
    shapes = ''.join(
        f'<path d="{p["d"]}" fill="none" stroke="{color}" '
        f'stroke-width="{p["stroke"]}" stroke-linecap="round" stroke-linejoin="round"/>'
        if 'stroke' in p
        else f'<path d="{p["d"]}" fill="{color}" fill-rule="evenodd"/>'
        for p in logo['paths']
    )
    offset = 50 * (1 - scale)
    rect = f'<rect width="100" height="100" fill="{background}"/>' if background else ''
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">{rect}'
        f'<g transform="translate({offset} {offset}) scale({scale})">'
        f'<g transform="{logo.get("transform", "")}">{shapes}</g></g></svg>'
    )
    cairosvg.svg2png(svg.encode(), write_to=path, output_width=size, output_height=size)


os.makedirs('fork/assets/icons', exist_ok=True)
for mark in MARKS:
    render(mark, f'fork/assets/icons/{mark}.png', 432, 0.62, background=BURGUNDY)
    # Android masks the outer third of adaptive icons.
    render(mark, f'fork/assets/icons/{mark}-foreground.png', 432, 0.54)
    # The system's start screen: 288dp, with the logo as large as in Splash.tsx.
    render(mark, f'fork/assets/icons/{mark}-splash.png', 1152, 120 / 288)

render(DEFAULT, 'fork/assets/icon.png', 1024, 0.64, background=BURGUNDY)
render(DEFAULT, 'fork/assets/adaptive-foreground.png', 1024, 0.54)
render(DEFAULT, 'fork/assets/adaptive-monochrome.png', 1024, 0.54)
render(DEFAULT, 'fork/assets/notification.png', 96, 0.92)
render(DEFAULT, 'fork/assets/splash-logo.png', 480, 1)
