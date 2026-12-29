// The demo: a chapter title with echo comes out of the wash, shrinks into the text box's label, a brief is typed, the cursor presses
// a pill, and the pill becomes a white result card through the neon morph. One Camera holds the whole world with a slow drift.
import {clamp, IO, key} from '../../kit/core';
import {Camera} from '../../kit/camera';
import {GLOW, Glow, LightSweep, RAMP_GREEN} from '../../kit/light';
import {Echo, TypeOn} from '../../kit/type';
import {inter} from '../../kit/fonts';
import {Card, Cursor, cascade, cursorAt, hoverAt, Pill, pressAt} from '../../kit/ui';
import {NeonMorph} from '../../kit/hero';
import {GREY_SECOND, INK_DARK} from '../theme';
import {BOX_IN, CLICK, CURSOR_IN, CURSOR_ON, ECHO_AT, LABEL_FROM, LABEL_TO, MORPH_AT, PILL_AT, SWEEP_AT, TYPE_AT} from '../timing';

// World layout (1920x1080 at the resting framing)
const BOX = {x: 360, y: 400, w: 1200, h: 250}; // invented: the box centred, 1200 wide in the world (1380 on screen through CAM)
const LABEL = {x: BOX.x + 4, y: BOX.y - 34, size: 44}; // lib ai-studio-voice: UI labels 42–44 px; invented: 34 px gap above the box
const PILL = {x: BOX.x + BOX.w - 461, y: BOX.y + BOX.h + 40, w: 461, h: 105}; // lib ai-studio-voice: "Generate voice" pill 461 x 105; invented: 40 px under the box
const CARD = {x: 460, y: 410, w: 1000, h: 230, r: 47}; // lib ai-studio-voice: result card radius 47; invented: size, it takes the box's place
// The camera holds the UI larger than life (ui.md): world → screen at scale CAM.s about world point (CAM.x, CAM.y).
// lib ai-studio-voice ref 575: the text box spans ~72% of the frame width, so a 1200 px box is shown at 1.15
const CAM = {s: 1.15, x: 960, y: 560};
const toWorld = (sx: number, sy: number) => ({x: (sx - 960) / CAM.s + CAM.x, y: (sy - 540) / CAM.s + CAM.y});
// lib ai-studio-voice: "Describe it" 384 px on screen, left edge at x −5, cut by the frame; placed in the world so it lands there
const TITLE = {...toWorld(-12, 820), size: 384 / CAM.s};

export const Brief = ({f}: {f: number}) => {
  // Title becomes label: scale and position in log space over ~25 frames (lib ai-studio-voice 500–527)
  const p = IO(clamp((f - LABEL_FROM) / (LABEL_TO - LABEL_FROM))); // In-out: an Out start jumped 17 levels in one frame (npm run jumps)
  const s = Math.pow(LABEL.size / TITLE.size, p);
  const dx = (LABEL.x - TITLE.x) * p, dy = (LABEL.y - TITLE.y) * p;
  // The UI leaves up and out as the pill morphs (lib ai-studio-voice: the rest of the UI slides up and out over 628–637, 9 frames)
  const out = clamp((f - MORPH_AT) / 9);
  const uiOut = {opacity: 1 - out, transform: `translateY(${-120 * out * out}px)`}; // invented: 120 px, accelerating (motion.md: exits accelerate)
  const boxOp = clamp((f - BOX_IN) / 4); // lib ai-studio-voice: box fades in over 4 frames
  const c = cursorAt(f, [
    {f: CURSOR_IN, x: 1720, y: 1010, o: 0}, {f: CURSOR_IN + 4, x: 1700, y: 990}, // lib: cursor fades over ~4 frames
    {f: CURSOR_ON, x: PILL.x + PILL.w * 0.55, y: PILL.y + PILL.h * 0.55}, // invented: lands right of the label's centre
    {f: CLICK + 6, x: PILL.x + PILL.w * 0.55, y: PILL.y + PILL.h * 0.55}, {f: CLICK + 10, x: PILL.x + PILL.w * 0.55, y: PILL.y + PILL.h * 0.55, o: 0},
  ], [CLICK]);
  const pill = cascade(f, PILL_AT, 0);
  // lib ai-studio-voice: the green chapter light recedes over 30–60 frames after the wash
  const floor = key(f, [[ECHO_AT, 0.62], [ECHO_AT + 60, 0.08], [MORPH_AT, 0.08], [MORPH_AT + 10, 0.3], [MORPH_AT + 50, 0.08]]); // invented: levels; the rise at the morph is light answering the press (light-color.md)
  return (
    <div style={{position: 'absolute', inset: 0, background: 'rgb(1,1,1)'}}>
      <Glow {...GLOW.horizon} intensity={floor} ramp={RAMP_GREEN} f={f}/>
      <Camera keys={[[ECHO_AT, CAM.s, CAM.x, CAM.y]]} drift={{from: ECHO_AT, to: 300}} f={f}>
        <div style={{position: 'absolute', inset: 0, ...uiOut}}>
          <div style={{position: 'absolute', inset: 0, opacity: boxOp}}><Card variant="textbox" {...BOX}/></div>
          <div style={{position: 'absolute', inset: 0, opacity: boxOp}}>
            {/* lib ai-studio-voice: typed text Inter 51 px; invented: 52 px inset, first baseline 96 px below the box top */}
            <TypeOn text="A 20-second demo film of motion-kit" at={TYPE_AT} x={BOX.x + 52} y={BOX.y + 96} size={51} f={f}
              ghost="Describe the film you want" caretFrom={BOX_IN + 4}/>
          </div>
          <div data-bleed style={{position: 'absolute', inset: 0, transformOrigin: `${TITLE.x}px ${TITLE.y}px`,
            transform: `translate(${dx}px, ${dy}px) scale(${s})`}}>
            <Echo text="Your brief" x={TITLE.x} y={TITLE.y} size={TITLE.size} at={ECHO_AT} f={f}/>
          </div>
        </div>
        <NeonMorph f={f} start={MORPH_AT} from={PILL} to={CARD} cardFill="#fefefe" cardBorder="#e6e6e6"
          control={<div style={{position: 'absolute', inset: 0, ...pill.style}}>
            <Pill {...PILL} label="Make the film" hover={hoverAt(f, CURSOR_ON - 2, Infinity, 1.4)} press={pressAt(f, CLICK)}/>
          </div>}>
          {/* lib ai-studio-voice: UI text 51–53 px (buttons) and 42–44 px (labels); invented: 64 px inset */}
          <div style={{position: 'absolute', left: 64, top: 64, ...inter(53, 485), color: INK_DARK}}>demo.mp4</div>
          <div style={{position: 'absolute', left: 64, top: 140, ...inter(42, 400), color: GREY_SECOND}}>1080p · 30 fps · 0:20</div>
        </NeonMorph>
        <LightSweep {...CARD} start={SWEEP_AT} color="#cfe0ff" opacity={0.8}/>
        <Cursor {...c}/>
      </Camera>
    </div>
  );
};
