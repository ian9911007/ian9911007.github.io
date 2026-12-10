"""Guard the closed-menu Duo frames and system indicator; requires Pillow."""
from io import BytesIO
from pathlib import Path
from subprocess import check_output
from PIL import Image, ImageChops, ImageStat

root = Path(__file__).resolve().parents[2] / 'assets/duo/native-190/loop'
names = [f'paper-{i}' for i in range(1, 6)] + [f'style-{i}' for i in range(1, 5)]
for name in names + ['layout', 'layout-flat']:
    with Image.open(root / (name + '.webp')) as image:
        rgb = image.convert('RGB')
    assert rgb.size == (952, 670), name
    bottom = list(rgb.crop((210, 633, 742, 668)).getdata())
    bright = sum(min(px) > 245 for px in bottom)
    assert bright / len(bottom) < .015, f'{name}: white picker visible near the system indicator'
    # The real home indicator covers both sides of the hinge. A layout cleanup
    # once preserved the right side but erased most of the left.
    def bar_columns(start, stop):
        return sum(min(sum(rgb.getpixel((x, y))) / 3 for y in range(648, 669)) < 115
                   for x in range(start, stop))
    assert bar_columns(380, 464) >= 64, f'{name}: left half of home indicator missing'
    assert bar_columns(487, 571) >= 64, f'{name}: right half of home indicator missing'
opening = Image.open(root.parent / 'opening-first.webp').convert('RGB')
first_frame = Image.open(BytesIO(check_output([
    'ffmpeg', '-v', 'error', '-i', str(root / 'opening-turns.mp4'),
    '-frames:v', '1', '-c:v', 'png', '-f', 'image2pipe', '-',
]))).convert('RGB')
difference = ImageChops.difference(opening, first_frame)
assert max(ImageStat.Stat(difference).mean) < .8, 'Opening poster does not match the actual first flip frame'
print(f'Checked {len(names)} settled frames plus both layout bases.')
