// Hook: "Every" alone on black over a rising blue horizon, then "frame," and "measured." land on the beat and the line re-centres.
// Pattern: one KineticLine with enter 'pop' + recentre is a sentence built on the beat; scale the whole line for the hook word's shrink.
import {IO, key, OUT} from '../../kit/core';
import {GLOW, Glow, RAMP_BLUE} from '../../kit/light';
import {KineticLine} from '../../kit/type';
import {Additive} from '../../kit/blur';
import {ACCENT_BLUE} from '../theme';
import {HOOK_WORDS} from '../timing';

export const Hook = ({f}: {f: number}) => {
  // lib ai-studio-voice: horizon glow peaks at 0.87 (frame 30) and rises over ~15–20 frames; alive from frame 0
  const glow = f < 30 ? key(f, [[0, 0.05], [18, 0.87]], OUT) : key(f, [[30, 0.87], [80, 0.45]], IO); // invented: 0.05 at frame 0 (black first, then light, alive from frame 0: grammar.md); recedes to 0.45 by 80 (lib: recede over 30–60 frames; ref 80 is darker than 30)
  // lib ai-studio-voice: the hook word shrinks 139.8 → ~95 px by frame 38 (scale 1.47 → 1 on a 95 px line)
  const s = key(f, [[0, 139.8 / 95], [38, 1]], OUT);
  return (
    <div style={{position: 'absolute', inset: 0, background: 'rgb(1,1,1)'}}>
      <Additive>
        <Glow {...GLOW.horizon} intensity={glow} ramp={RAMP_BLUE} f={f}/>
        {/* lib ai-studio-voice: text over light is drawn additively; sentence 62–105 pops a word per beat and re-centres */}
        <KineticLine words={['Every', 'frame,', {text: 'measured.', accent: true}]} at={HOOK_WORDS} x={960} y={575} size={95}
          enter="pop" recentre accent={ACCENT_BLUE} f={f} style={{transform: `scale(${s})`}}/>
      </Additive>
    </div>
  );
};
