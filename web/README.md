# Site do Motion Kit

Página de apresentação da skill, em português (`/`) e inglês (`/en/`). Astro 7 e Tailwind 4. Segue o
[guia do ecossistema gepetojj](https://github.com/gepetojj/gepetojj-lp/blob/main/docs/ecossistema.md).

```bash
npm ci
npm run dev
```

- **A linha** (`src/scripts/linha.ts`): sublinha a frase da capa, entra em cada filme na forma que ele já tem e termina sob a frase de quem lê. O caminho sai das caixas reais da página.
- **Os encaixes** (`src/data/filmes.json`): para cada filme, o quadro usado, por onde a linha entra e sai, e o desenho dela em cima do quadro. Trocou um quadro? Rode `node scripts/quadros.mjs` (precisa de ffmpeg).
- **Os filmes** vêm de `../samples`, sem cópia. Na Vercel, use `web` como Root Directory e deixe ligada a opção de incluir arquivos de fora dela.
- **Os textos** estão em `src/i18n/pt.ts` e `src/i18n/en.ts`, com as mesmas chaves.
- **Imagens de compartilhamento**: `public/og.png` e `og-en.png` são capturas de `/og/pt` e `/og/en` em 1200 × 630.
- **Domínio**: `https://motionkit.gepetojj.com`; a variável `SITE_URL` o substitui.
