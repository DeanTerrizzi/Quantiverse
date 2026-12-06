"""Fail if a raw Android screenshot (`adb exec-out screencap`, no -p) is blank in the middle.

The middle of the screen belongs to the app's page; the status and navigation bars at the top and
bottom are drawn by Android even when the page is not, so they are left out. A page that drew has
text, and so many distinct colours; a blank one is a single flat colour.

Usage: python3 screen-not-blank.py screenshot.raw
"""
import struct
import sys
from collections import Counter

data = open(sys.argv[1], 'rb').read()
width, height = struct.unpack_from('<II', data)
# The header is 12 bytes (width, height, pixel format), or 16 with the colour space (Android 12+).
header = next((h for h in (16, 12) if len(data) - h == width * height * 4), None)
if header is None:
    sys.exit(f'Unexpected screenshot format: {len(data)} bytes for {width}x{height}')

pixels = memoryview(data)[header:]
counts = Counter()
for y in range(height // 4, height * 3 // 4, 6):
    row = y * width * 4
    for x in range(width // 10, width * 9 // 10, 6):
        i = row + x * 4
        counts[bytes(pixels[i:i + 3])] += 1

samples = sum(counts.values())
background = counts.most_common(1)[0][1]
other = 1 - background / samples
print(f'Middle of the screen: {len(counts)} distinct colours, {other:.1%} of samples differ from the background')
if len(counts) < 4 or other < 0.005:
    sys.exit('The middle of the screen is blank')
