import { PNG } from "pngjs";
import fs from "fs";
import path from "path";
import { createWriteStream } from "fs";
import { pipeline } from "stream/promises";

const out = path.join(process.cwd(), "public", "images");
fs.mkdirSync(out, { recursive: true });

function radial(w, h, cx, cy, colors) {
  const png = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x - cx) / w;
      const dy = (y - cy) / h;
      const d = Math.sqrt(dx * dx + dy * dy);
      const t = Math.min(1, d * 1.4);
      const [r1, g1, b1] = colors[0];
      const [r2, g2, b2] = colors[1];
      const r = Math.round(r1 + (r2 - r1) * t);
      const g = Math.round(g1 + (g2 - g1) * t);
      const b = Math.round(b1 + (b2 - b1) * t);
      const idx = (w * y + x) << 2;
      png.data[idx] = r;
      png.data[idx + 1] = g;
      png.data[idx + 2] = b;
      png.data[idx + 3] = 255;
    }
  }
  return png;
}

async function save(name, png) {
  await pipeline(png.pack(), createWriteStream(path.join(out, name)));
}

const W = 320;
const H = 320;
const cx = W / 2;
const cy = H * 0.42;

await Promise.all([
  save("rose-red.png", radial(W, H, cx, cy, [[120, 20, 40], [45, 8, 18]])),
  save("tulip-pink.png", radial(W, H, cx, cy, [[255, 160, 190], [180, 60, 100]])),
  save("lily-white.png", radial(W, H, cx, cy, [[255, 252, 248], [210, 205, 198]])),
  save("peony-blush.png", radial(W, H, cx, cy, [[255, 200, 210], [200, 120, 140]])),
  save("sunflower-gold.png", radial(W, H, cx, cy, [[255, 210, 60], [160, 100, 20]])),
  save("hydrangea-blue.png", radial(W, H, cx, cy, [[160, 190, 240], [70, 90, 150]])),
  save("wrap-kraft.png", radial(W, H, W / 2, H / 2, [[210, 185, 150], [140, 115, 85]])),
  save("wrap-ivory.png", radial(W, H, W / 2, H / 2, [[255, 250, 242], [230, 220, 205]])),
  save("ribbon-gold.png", radial(W, H, W / 2, H / 2, [[255, 220, 140], [180, 130, 50]])),
  save("ribbon-blush.png", radial(W, H, W / 2, H / 2, [[255, 200, 210], [200, 120, 135]])),
]);

console.log("Wrote images to", out);
