/*
**Motion Kit · v1.0.0**
- **Story** · motion-kit makes films where every frame is measured: you give a brief, it hands back an original film built from a measured reference.
- **Format** · 1920x1080 at 30 fps, 20 s (600 frames), no other ratios
- **Reference** · ai-studio-voice (all acts)
- **Arc** · hook 0–90 · chapter 90–150 · demo 150–290 · proof 290–440 · CTA 440–530 · address 530–597 · black 597–600
- **Devices** · hook → word alone on black over a blue horizon that rises, the hook word shrinking 1.47 → 1 (ai 0–40); sentence → built
  on the beat with a re-centring settle (ai 62–107); hook → chapter: green colour wash (ai 126–150); chapter → giant title with echo out of
  the wash (ai 478–499); title → becomes the text box's label (ai 500–548); demo → typing with a ghost placeholder (ai 548–605), a pill
  cascading in (ai 589–611), cursor hover and press (ai 610–651), neon morph into a white result card (ai 1570–1615) and a light sweep
  (ai 991–995); demo → proof: white flash (ai 303–321); proof → talking dot orb with karaoke (ai 2366–2595); proof → CTA: flash (ai
  2580–2595); CTA → calm title on black (ai 2596–2654); address → hard cut, small grey address settling (ai 2655–2758), cut to black (ai 2759)
- **Look** · ground rgb(1,1,1); light events: blue horizon (hook), green wash and floor (chapter, demo, proof), neon rim (the morph);
  Inter only (OFL, ships with the template); one accent: "measured." in the hook's blue
- **Material** · real: the kit's own name, this film's own format (1080p · 30 fps · 0:20) · built: the brief box, the pill, the result card ·
  absent: logos, metrics, quotes, customers
*/
// The demo film: built only from src/kit. Read it top to bottom to learn the patterns:
// - every scene is a component of the absolute frame `f` (no <Sequence>), so a Wash or Flash can hold both scenes at once;
// - timing lives in timing.ts and every number in the scenes names its source (lib ai-studio-voice: …, or invented: why);
// - transitions are kit components wrapping the outgoing and incoming scene.
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useFonts} from '../kit/fonts';
import {Flash, Wash} from '../kit/light';
import {Hook} from './scenes/hook';
import {Brief} from './scenes/brief';
import {Proof} from './scenes/proof';
import {Address, Cta} from './scenes/close';
import {ADDRESS_AT, BLACK_AT, DURATION, FLASH1_AT, FLASH2_AT, FPS, WASH_AT} from './timing';

const Film = () => {
  useFonts();
  const f = useCurrentFrame();
  let body;
  if (f < FLASH1_AT - 10) body = <Wash at={WASH_AT} f={f} out={<Hook f={f}/>} in={<Brief f={f}/>}/>;
  else if (f < FLASH2_AT - 10) body = <Flash at={FLASH1_AT} f={f} out={<Brief f={f}/>} in={<Proof f={f}/>}/>;
  else if (f < ADDRESS_AT) body = <Flash at={FLASH2_AT} f={f} out={<Proof f={f}/>} in={<Cta f={f}/>}/>;
  else if (f < BLACK_AT) body = <Address f={f}/>;
  else body = null;
  return <AbsoluteFill style={{background: 'rgb(1,1,1)'}}>{body}</AbsoluteFill>;
};

export const DEMO = {id: 'demo', component: Film, durationInFrames: DURATION, fps: FPS, width: 1920, height: 1080};
