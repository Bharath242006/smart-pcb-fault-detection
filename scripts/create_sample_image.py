"""Generate a sample PCB-style placeholder image for demos."""
from pathlib import Path

try:
    from PIL import Image, ImageDraw
except ImportError:
    print("Install pillow: pip install pillow")
    raise

out = Path(__file__).resolve().parents[1] / "dataset" / "samples" / "sample_pcb.png"
out.parent.mkdir(parents=True, exist_ok=True)

img = Image.new("RGB", (640, 480), color=(20, 30, 45))
draw = ImageDraw.Draw(img)

# PCB substrate
draw.rectangle([40, 40, 600, 440], fill=(15, 50, 35), outline=(34, 197, 94))

# Traces
for i in range(8):
    y = 80 + i * 45
    draw.line([(60, y), (580, y)], fill=(74, 222, 128), width=2)

# Pads / components
for x in range(100, 550, 80):
    for y in range(100, 400, 70):
        draw.rectangle([x, y, x + 30, y + 20], fill=(30, 41, 59), outline=(148, 163, 184))

draw.text((120, 200), "SMART PCB FAULT DETECTION - SAMPLE", fill=(34, 211, 238))
img.save(out)
print(f"Created {out}")
