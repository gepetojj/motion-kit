// A passagem: um traço sublinha o pedido, atravessa a página e entra em cada filme na forma que ele já tem.
// O caminho sai das caixas reais e é refeito quando o layout muda.
const PONTA = 0.8; // altura da tela em que a ponta do traço anda
const RITMO = 0.2; // px de rolagem, no mínimo, para cada px de traço
const PRESSA = 0.16; // quanto a ponta alcança a rolagem a cada quadro
const SUBLINHA_MS = 900; // o traço sob a frase da capa
const FOLGA = 14; // distância do traço ao sair por baixo de um filme

type P = [number, number];
type Trecho = { chaves: [number, number][]; mede: number; pinta: (p: number) => void; feito: number; fixo?: boolean };
type Filme = { el: HTMLElement; video: HTMLVideoElement; botao: HTMLButtonElement; tracos: SVGPathElement[]; mede: number[]; encaixou: boolean; visivel: boolean; quer: boolean };

const parado = matchMedia("(prefers-reduced-motion: reduce)");
const economia = !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
const page = document.querySelector<HTMLElement>(".page")!;
const svg = document.querySelector<SVGSVGElement>(".linha")!;
const alvo = (n: string) => document.querySelector<HTMLElement>(`[data-linha="${n}"]`)!;

let trechos: Trecho[] = [];
let rolagem = scrollY;
let capa = 0;
let inicio = 0;
let quadro = 0;

const caixa = (el: Element) => {
  const r = el.getBoundingClientRect();
  const o = page.getBoundingClientRect();
  return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, w: r.width, h: r.height };
};

/* os filmes */
const filmes: Filme[] = [...document.querySelectorAll<HTMLElement>("[data-filme]")].map((el) => {
  const tracos = [...el.querySelectorAll<SVGPathElement>(".encaixe path")];
  return { el, video: el.querySelector("video")!, botao: el.querySelector<HTMLButtonElement>(".tocar")!, tracos, mede: tracos.map((p) => p.getTotalLength()), encaixou: false, visivel: false, quer: !parado.matches && !economia };
});

function prepara(f: Filme) {
  if (f.video.src) return;
  f.video.muted = true;
  f.video.preload = "auto";
  f.video.src = f.video.dataset.src!;
  f.video.addEventListener("loadedmetadata", () => { f.video.currentTime = +f.video.dataset.inicio!; }, { once: true });
}
function atualiza(f: Filme) {
  if (f.quer && f.visivel && f.encaixou) {
    prepara(f);
    f.video.play().catch(() => rotula(f));
  } else f.video.pause();
}
function rotula(f: Filme) {
  const texto = f.video.paused ? f.botao.dataset.tocar! : f.botao.dataset.pausar!;
  f.botao.textContent = texto;
  f.botao.setAttribute("aria-label", `${texto} ${f.botao.dataset.nome}`);
}
const olho = new IntersectionObserver((es) => {
  for (const e of es) {
    const f = filmes.find((x) => x.el.contains(e.target))!;
    f.visivel = e.isIntersecting;
    atualiza(f);
  }
}, { threshold: 0.25 });
for (const f of filmes) {
  olho.observe(f.el.querySelector(".tela")!);
  f.video.addEventListener("playing", () => { f.el.dataset.rodando = ""; rotula(f); });
  f.video.addEventListener("pause", () => rotula(f));
  f.botao.addEventListener("click", () => {
    f.quer = f.video.paused;
    f.encaixou = f.visivel = true;
    atualiza(f);
  });
}
const encaixa = (f: Filme, p: number) => {
  const total = f.mede.reduce((a, b) => a + b, 0);
  let resta = p * total;
  f.tracos.forEach((t, i) => {
    const m = f.mede[i];
    const q = Math.max(0, Math.min(m, resta));
    t.style.strokeDasharray = `${m} ${m}`;
    t.style.strokeDashoffset = `${m - q}`;
    t.style.visibility = q > 0 ? "visible" : "hidden";
    resta -= m;
  });
  if (p > 0 && p < 1 && f.quer && Math.abs(scrollY - rolagem) < innerHeight) prepara(f);
  if (p >= 1 && !f.encaixou) { f.encaixou = true; atualiza(f); }
};

/* a curva medida: 59·e^(−0,113·t) px, 30 quadros por segundo; o corpo do filme é 125 px */
const curva = alvo("curva").querySelector<SVGSVGElement>("svg")!;
const sobe = document.querySelector<HTMLElement>(".sobe")!;
const palavras = [...sobe.querySelectorAll<HTMLElement>("span")];
let subindo = 0;
let subiu = false;
if (!parado.matches) sobe.dataset.espera = "";
function assenta(refaz: boolean) {
  subiu = true;
  cancelAnimationFrame(subindo);
  delete sobe.dataset.espera;
  if (parado.matches) return;
  const t0 = performance.now();
  const anima = (agora: number) => {
    const q = (Math.max(0, agora - t0) / 1000) * 30;
    if (refaz) corta(curva, Math.min(1, q / 40));
    let fim = q >= 40;
    palavras.forEach((p, i) => {
      const t = q - i * 6;
      p.style.visibility = t < 0 ? "hidden" : "visible";
      p.style.transform = t > 60 ? "" : `translateY(${((59 / 125) * Math.exp(-0.113 * Math.max(0, t))).toFixed(4)}em)`;
      if (t <= 60) fim = false;
    });
    if (!fim) subindo = requestAnimationFrame(anima);
  };
  subindo = requestAnimationFrame(anima);
}
document.querySelector(".repetir")!.addEventListener("click", () => assenta(true));
const corta = (el: SVGElement, p: number) => { el.style.clipPath = p >= 1 ? "none" : `inset(-12px ${((1 - p) * 100).toFixed(2)}% -12px -12px)`; };

/* o caminho */
function desenho(pts: P[], raio: number) {
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const la = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const r = Math.min(raio, la / 2, lc / 2);
    d += `L${[b[0] - ((b[0] - a[0]) / la) * r, b[1] - ((b[1] - a[1]) / la) * r]}Q${b} ${[b[0] + ((c[0] - b[0]) / lc) * r, b[1] + ((c[1] - b[1]) / lc) * r]}`;
  }
  return `${d}L${pts.at(-1)}`;
}
function risca(d: string) {
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", d);
  svg.append(p);
  const total = p.getTotalLength();
  p.style.strokeDasharray = `${total} ${total}`;
  return { total, pinta: (q: number) => { p.style.visibility = q > 0 ? "visible" : "hidden"; p.style.strokeDashoffset = `${total * (1 - q)}`; } };
}

function rota() {
  const vh = innerHeight;
  svg.replaceChildren();
  trechos = [];
  const cont = caixa(alvo("curva"));
  const g = Math.min(cont.l, parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--gutter"))) / 2;
  const L = cont.l - g;
  const R = Math.min(cont.r + g, page.clientWidth - 4);
  const passo = (pts: P[], teto = Infinity) => {
    const { total, pinta } = risca(desenho(pts, Math.min(g, 28)));
    let soma = 0;
    const comp = pts.map((p, i) => (soma += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
    trechos.push({ chaves: pts.map((p, i): [number, number] => [Math.min(teto, p[1] - vh * PONTA), comp[i] / soma]), mede: total, pinta, feito: -1 });
  };

  // sob a frase da capa
  const frase = alvo("frase");
  const base = document.createElement("i");
  base.style.cssText = "display:inline-block;width:0;height:0";
  frase.append(base);
  const yb = caixa(base).b + parseFloat(getComputedStyle(frase).fontSize) * 0.13;
  base.remove();
  const fr = caixa(frase);
  const s = risca(`M${fr.l + 4} ${yb + 2}C${fr.l + fr.w * 0.3} ${yb - 4} ${fr.l + fr.w * 0.65} ${yb + 5} ${fr.r} ${yb}`);
  trechos.push({ chaves: [[0, 0], [0, 1]], mede: 0, pinta: s.pinta, feito: -1, fixo: true });

  // de filme em filme
  let de: P[] = [[fr.r, yb], [R, yb]];
  let onde: "l" | "r" = "r";
  let antes: ReturnType<typeof caixa> | null = null;
  let baixo = false;
  let lado = 0; // x livre entre dois filmes lado a lado
  for (const f of filmes) {
    const c = caixa(f.el.querySelector(".tela")!);
    const [ladoE, fe] = f.el.dataset.entra!.split(",") as ["l" | "r", string];
    const [ladoS, fs] = f.el.dataset.sai!.split(",") as ["l" | "r" | "b", string];
    const y = c.t + c.h * +fe;
    const x = ladoE === "l" ? c.l : c.r;
    const calha = ladoE === "l" ? L : R;
    if (baixo && antes && c.l > antes.r) {
      const meio = (lado = (antes.r + c.l) / 2);
      de.push([meio, de.at(-1)![1]], [meio, y]);
    } else if (baixo) de.push([calha, de.at(-1)![1]], [calha, y]);
    else if (onde !== ladoE) { const yc = c.t - Math.min(32, g + 8); de.push([de.at(-1)![0], yc], [calha, yc], [calha, y]); }
    else de.push([calha, y]);
    de.push([x, y]);
    // o traço chega a tempo de o filme começar inteiro na tela
    const centro = c.t + c.h / 2 - vh * 0.56;
    passo(de, centro - vh * 0.24);
    trechos.push({ chaves: [[centro - vh * 0.24, 0], [centro, 1]], mede: vh * 1.1, pinta: (p) => encaixa(f, p), feito: -1 });
    baixo = ladoS === "b";
    if (baixo) { const xs = c.l + c.w * +fs; de = [[xs, c.b], [xs, c.b + FOLGA]]; }
    else { const ys = c.t + c.h * +fs; onde = ladoS as "l" | "r"; de = [[onde === "l" ? c.l : c.r, ys], [onde === "l" ? L : R, ys]]; }
    antes = c;
  }

  // a curva, e dela até a sua frase
  const yf = cont.t + (296 / 300) * cont.h;
  // com os dois últimos filmes lado a lado, desce pelo vão e passa por baixo das legendas
  if (lado) { const y = de.at(-1)![1]; const yp = caixa(document.querySelector(".par")!).b + 28; de.push([lado, y], [lado, yp], [L, yp]); }
  else de.push([L, de.at(-1)![1]]);
  passo([...de, [L, yf], [cont.l, yf]]);
  trechos.push({ chaves: [[cont.t - vh * 0.45, 0], [cont.t - vh * 0.22, 1]], mede: vh * 0.8, feito: -1, pinta: (p) => { corta(curva, p); if (p >= 1 && !subiu) assenta(false); } });
  const yc = cont.t + (7.2 / 300) * cont.h;
  const inst = alvo("instalar");
  const ym = caixa(inst).t + parseFloat(getComputedStyle(inst).paddingTop) * 0.5;
  const fim = caixa(alvo("fim"));
  passo([[cont.r, yc], [R, yc], [R, ym], [L, ym], [L, fim.b], [fim.r, fim.b]]);

  // a rolagem de cada chave só cresce, no ritmo mínimo, e a última cabe no fim da página
  let fimAntes = 0;
  for (const t of trechos) if (!t.fixo) t.chaves.forEach((c, i) => {
    const px = i ? (c[1] - t.chaves[i - 1][1]) * t.mede * RITMO : 1;
    fimAntes = c[0] = Math.max(fimAntes + Math.max(1, px), c[0]);
  });
  const max = document.documentElement.scrollHeight - vh - 8;
  const k = trechos.at(-1)!.chaves;
  const k0 = k[0][0];
  if (k.at(-1)![0] > max) for (const c of k) c[0] = k0 + ((c[0] - k0) * (max - k0)) / (fimAntes - k0);
}

function pinta() {
  for (const t of trechos) {
    let p = 0;
    if (t.fixo) p = capa;
    else if (capa >= 1) {
      const k = t.chaves;
      if (rolagem >= k.at(-1)![0]) p = 1;
      else for (let i = 1; i < k.length; i++) {
        if (rolagem < k[i - 1][0] || rolagem >= k[i][0]) continue;
        p = k[i - 1][1] + ((rolagem - k[i - 1][0]) / (k[i][0] - k[i - 1][0])) * (k[i][1] - k[i - 1][1]);
      }
    }
    if (p !== t.feito) { t.feito = p; t.pinta(p); }
  }
}
function anda(agora: number) {
  quadro = 0;
  const falta = scrollY - rolagem;
  rolagem = Math.abs(falta) < 0.5 ? scrollY : rolagem + falta * PRESSA;
  if (inicio) {
    const q = Math.min(1, (agora - inicio) / SUBLINHA_MS);
    capa = Math.max(capa, 1 - (1 - q) ** 3);
    if (q === 1) inicio = 0;
  }
  pinta();
  if (inicio || rolagem !== scrollY) acorda();
}
const acorda = () => { quadro ||= requestAnimationFrame(anda); };
const comeca = () => { if (!capa && !inicio) { inicio = performance.now(); acorda(); } };
function monta() {
  rota();
  if (parado.matches) { capa = 1; rolagem = Infinity; pinta(); return; }
  pinta();
  acorda();
}
addEventListener("scroll", () => { if (!parado.matches) { comeca(); acorda(); } }, { passive: true });
new ResizeObserver(monta).observe(page);
addEventListener("resize", monta);
parado.addEventListener("change", () => { rolagem = scrollY; monta(); });
monta();
document.fonts.ready.then(monta);
if (!parado.matches) setTimeout(comeca, 500);

/* copiar */
const aviso = document.querySelector<HTMLElement>("#aviso")!;
async function copia(texto: string, b: HTMLButtonElement) {
  const antes = (b.dataset.texto ??= b.textContent!);
  let r = b.dataset.ok!;
  try { await navigator.clipboard.writeText(texto); } catch { r = b.dataset.falha!; }
  b.textContent = aviso.textContent = r;
  setTimeout(() => { b.textContent = antes; aviso.textContent = ""; }, 1800);
}
for (const b of document.querySelectorAll<HTMLButtonElement>("[data-copia]")) b.addEventListener("click", () => copia(b.dataset.copia!, b));
const form = document.querySelector<HTMLFormElement>(".escreve")!;
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const campo = form.querySelector("textarea")!;
  copia(form.dataset.prefixo! + (campo.value.trim() || campo.placeholder), form.querySelector("button")!);
});
