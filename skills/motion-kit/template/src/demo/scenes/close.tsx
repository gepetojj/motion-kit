// Close: a calm call to action on black, then a hard cut to a small grey address that settles in scale.
import {key} from '../../kit/core';
import {Camera} from '../../kit/camera';
import {KineticLine} from '../../kit/type';
import {ADDRESS_GREY} from '../theme';
import {ADDRESS_AT, CTA_WORDS, FLASH2_AT} from '../timing';

export const Cta = ({f}: {f: number}) => (
  <div style={{position: 'absolute', inset: 0, background: 'rgb(1,1,1)'}}>
    {/* the camera's slow drift keeps the calm title alive (motion.md § Holds) */}
    <Camera keys={[[FLASH2_AT, 1, 960, 540]]} drift={{from: FLASH2_AT, to: ADDRESS_AT}} f={f}>
      {/* lib ai-studio-voice: call to action 156 px, two lines, on near-black, no light; words rise on the beat */}
      <KineticLine words={['Make', 'your', 'film']} at={CTA_WORDS.slice(0, 3)} x={960} y={500} size={156} f={f}/>
      <KineticLine words={['with', 'motion-kit']} at={CTA_WORDS.slice(3)} x={960} y={500 + 1.2 * 156} size={156} f={f}/>
    </Camera>
  </div>
);
// invented: line pitch 1.2 em for the two CTA lines (the reference's two-line CTA was not measured)

export const Address = ({f}: {f: number}) => {
  // lib ai-studio-voice: the address enters at 1.41× and settles to 1.0 over ~80 frames (1.13 at +7, 1.05 at +25), no fade
  const s = key(f - ADDRESS_AT, [[0, 1.41], [7, 1.13], [25, 1.05], [80, 1]], (t) => 1 - (1 - t) * (1 - t));
  return (
    <div style={{position: 'absolute', inset: 0, background: 'rgb(1,1,1)'}}>
      {/* lib ai-studio-voice: address 82 px, tracking −0.021 em, grey 193 */}
      <KineticLine words={['/motion-kit']} at={[ADDRESS_AT]} x={960} y={570} size={82} track={-0.021} color={ADDRESS_GREY} enter="pop"
        f={f} style={{transform: `scale(${s})`}}/>
    </div>
  );
};
