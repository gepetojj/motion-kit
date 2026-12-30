import type { APIRoute } from "astro";

const rules = `# Motion Kit: o site é público; buscadores e assistentes de IA podem ler tudo.
User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /`;

export const GET: APIRoute = ({ site }) =>
  new Response(`${rules}\nSitemap: ${new URL("/sitemap-index.xml", site).href}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
