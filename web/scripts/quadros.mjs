// Tira de cada filme de ../samples o quadro em que o traço da página se encaixa.
// Uso: node scripts/quadros.mjs   (precisa de ffmpeg)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import sharp from "sharp";

const raiz = new URL("..", import.meta.url).pathname;
const filmes = JSON.parse(readFileSync(`${raiz}src/data/filmes.json`, "utf8"));
for (const f of filmes) {
  const png = execFileSync("ffmpeg", ["-v", "error", "-nostdin", "-i", `${raiz}../samples/${f.id}.mp4`, "-vf", `select=eq(n\\,${f.quadro})`, "-fps_mode", "passthrough", "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], { maxBuffer: 1 << 26 });
  let img = sharp(png).removeAlpha();
  if (f.apaga) {
    // Leafmark: o risco do lápis sai do quadro, porque quem risca é o traço da página
    const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
    const [x0, y0, x1, y1] = f.apaga;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = (y * info.width + x) * 3;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      if (r > 110 && r - b > 14) data.set([255, 254, 248], i);
    }
    img = sharp(data, { raw: info });
  }
  await img.jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toFile(`${raiz}src/assets/quadros/${f.id}.jpg`);
}
