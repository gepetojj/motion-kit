// Proof: the dot orb talks while a karaoke caption lights word by word under it, then the lower line leaves first.
import {key} from '../../kit/core';
import {DotOrb} from '../../kit/hero';
import {Karaoke} from '../../kit/type';
import {GLOW, Glow, RAMP_GREEN} from '../../kit/light';
import {FLASH1_AT, KARAOKE_IN, KARAOKE_OUT, KARAOKE_WORDS} from '../timing';

export const Proof = ({f}: {f: number}) => {
  const last = KARAOKE_WORDS[KARAOKE_WORDS.length - 1];
  // the orb talks while the words are said (lib ai-studio-voice: S8 the orb talks under the paragraph)
  const talk = key(f, [[KARAOKE_WORDS[0] - 4, 0], [KARAOKE_WORDS[0], 1], [last + 10, 1], [last + 20, 0]]); // invented: 4- and 10-frame ramps
  // lib ai-studio-voice: green floor light after the flash, receding over ~60 frames
  const floor = key(f, [[FLASH1_AT, 0.5], [FLASH1_AT + 60, 0.2]]); // invented: levels
  return (
    <div style={{position: 'absolute', inset: 0, background: 'rgb(1,1,1)'}}>
      <Glow {...GLOW.horizon} intensity={floor} ramp={RAMP_GREEN} f={f}/>
      {/* lib ai-studio-voice: S8 orb r ≈ 224, centre y 385 */}
      <DotOrb x={960} y={385} r={224} talk={talk} f={f}/>
      {/* lib ai-studio-voice: captions 45–65 px, block rise ~70 px (S8 2368–2426), words lighting alone over 6–20 frames */}
      <Karaoke lines={['Every curve and every cut', 'comes from a measured film.']} at={KARAOKE_WORDS} dur={8} x={960} y={790} size={60}
        align="center" enter={KARAOKE_IN} dist={70} exit={KARAOKE_OUT} f={f}/>
    </div>
  );
};
