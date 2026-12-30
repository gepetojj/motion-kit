// Probe: reads the text the browser really drew, so `npm run check` can judge it. Root.tsx wraps every film with it; it does nothing
// unless the render passes {"probe": true}. For each frame it logs one line, "PROBE {f, t: [{text, x, y, w, h, bleed, id, line}, …]}": the drawn box
// of every text node, after cameras and transforms. The pixels (contrast) are read from the frame itself by scripts/check.mjs.
//
// Components name what belongs together: `data-line` on a sentence set word by word, `data-id` on a text that changes (typing).
// Three attributes let a film state an intention: `data-bleed` on text meant to be cut by the frame (a giant word), `data-decor` on text that is
// not meant to be read (a texture, a ghost, an echo), and `data-skim` on text that is seen as one of many (six messages that pour in).
import {useLayoutEffect, useState} from 'react';
import type {ComponentType} from 'react';
import {continueRender, delayRender, getInputProps, useCurrentFrame} from 'remotion';

import type {Told} from './lens';

let woke = false; // this page has drawn its first frame

type Box = {text: string; x: number; y: number; w: number; h: number; bleed: boolean; skim?: boolean; id?: string; line?: string};

/** The largest sentence a word belongs to (a headline's lines are one thing to read). */
function outermost(el: HTMLElement) {
  let line: string | undefined;
  for (let e = el.closest<HTMLElement>('[data-line]'); e; e = e.parentElement?.closest<HTMLElement>('[data-line]') ?? null) line = e.dataset.line;
  return line;
}

function read(root: HTMLElement): Box[] {
  const out: Box[] = [], walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), r = document.createRange();
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const text = (n.textContent ?? '').trim(), el = n.parentElement;
    if (!text || !el || !el.checkVisibility({opacityProperty: true, visibilityProperty: true}) || el.closest('[data-decor], style, script')) continue;
    r.selectNodeContents(n);
    const b = r.getBoundingClientRect();
    if (b.width < 1 || b.height < 1) continue;
    out.push({text, x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), bleed: Boolean(el.closest('[data-bleed]')), ...(el.closest('[data-skim]') ? {skim: true} : {}),
      id: el.closest<HTMLElement>('[data-id]')?.dataset.id, line: outermost(el)});
  }
  return out;
}

function Reader({root}: {root: HTMLElement | null}) {
  const f = useCurrentFrame();
  const [first] = useState(() => delayRender('probe: first frame'));
  useLayoutEffect(() => {
    if (!root) return;
    const h = delayRender(`probe: frame ${f}`);
    let live = true, tries = 0;
    // two passes: components that measure their text draw one commit after the frame changes
    let t: ReturnType<typeof setTimeout>;
    const say = () => {
      const lens = (window as Told).__lens; // a 3D scene reports its own words, when it has drawn this frame
      // a film that waits for its fonts is empty on the first frame of every page: read then, its words would seem to leave and come back
      if (live && !root.textContent && tries++ < (!root.firstElementChild || document.fonts.status === 'loading' ? 200 : woke ? 0 : 20)) {t = setTimeout(say, 50); return;}
      woke = true;
      if (live && lens && lens.f !== f) {t = setTimeout(say, 30); return;}
      if (live) console.log(`PROBE ${JSON.stringify({f, t: [...read(root), ...(lens?.t ?? [])]})}`);
      continueRender(h); continueRender(first);
    };
    t = setTimeout(say, 60);
    return () => { live = false; clearTimeout(t); continueRender(h); };
  }, [f, root, first]);
  return null;
}

/** Wraps a film's component. Without {"probe": true} in the input props it returns the component unchanged. */
export function withProbe(C: ComponentType): ComponentType<Record<string, unknown>> {
  if (!(getInputProps() as {probe?: boolean}).probe) return C as ComponentType<Record<string, unknown>>;
  return function Probed(p: Record<string, unknown>) {
    const [root, setRoot] = useState<HTMLElement | null>(null);
    return <div ref={setRoot} style={{position: 'absolute', inset: 0}}><C {...p}/><Reader root={root}/></div>;
  };
}
