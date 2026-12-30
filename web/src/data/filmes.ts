import type { ImageMetadata } from "astro";
import dados from "./filmes.json";
import leafmark from "../../../samples/leafmark.mp4?url";
import domino from "../../../samples/domino.mp4?url";
import compasso from "../../../samples/compasso.mp4?url";
import sparkPix from "../../../samples/spark-pix.mp4?url";
import cume from "../../../samples/cume.mp4?url";
import sparkAgent from "../../../samples/spark-agent.mp4?url";

export type Id = "leafmark" | "domino" | "compasso" | "spark-pix" | "cume" | "spark-agent";
const videos: Record<Id, string> = { leafmark, domino, compasso, "spark-pix": sparkPix, cume, "spark-agent": sparkAgent };
const quadros = import.meta.glob<{ default: ImageMetadata }>("../assets/quadros/*.jpg", { eager: true });

export const filme = (id: Id) => {
  const f = dados.find((d) => d.id === id)!;
  return { ...f, video: videos[id], poster: quadros[`../assets/quadros/${id}.jpg`].default, inicio: f.quadro / 30 };
};
