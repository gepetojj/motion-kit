// The demo film's timeline, in frames at 30 fps. Every beat names the reference frames it borrows its length from
// (ai-studio-voice, references/library/ai-studio-voice/beats.md). Scenes take the absolute frame, so these are global.
export const FPS = 30;
export const DURATION = 600; // brief: a ~20 s film
export const LIKE = 'ai-studio-voice'; // the rhythm to be judged against

// Hook: one word alone, then the sentence built on the beat. lib ai-studio-voice 0–40 (word alone), 62–105 (one word per beat, gaps 5–8)
export const HOOK_WORDS = [0, 44, 51];
// Wash into the chapter word. lib ai-studio-voice: 126 → peak 134, giant word from 135 (Wash defaults: rise 8, at = first incoming frame)
export const WASH_AT = 90;
// Chapter title with echo out of the wash, then it becomes the text box's label. lib: echo 479–500, title → label 500–527 (~25 frames)
export const ECHO_AT = 90;
export const LABEL_FROM = 118, LABEL_TO = 143; // lib ai-studio-voice: title becomes label over ~25 frames
export const BOX_IN = 140; // lib: box fades in 529–533, 4 frames, as the label lands
export const TYPE_AT = 150; // lib: typing starts ~19 frames after the box (529 → 548)
export const PILL_AT = 168; // lib: the buttons cascade in as typing ends (590 vs 605); 10 frames earlier here, so the label can be read before the click
export const CURSOR_IN = 176, CURSOR_ON = 196, CLICK = 206; // lib: hover 610, click 620 (cursor rests ~10 frames before the click)
export const MORPH_AT = 210; // NeonMorph t 0, 4 frames after the click (lib: the control answers on the press)
export const SWEEP_AT = 244; // LightSweep on the result card (lib: 991–995, a saved result)
// Flash into the orb. lib ai-studio-voice: 303 → 311, cut at 312
export const FLASH1_AT = 290;
export const KARAOKE_IN = 296; // lib: the caption block rises in just after the flash (2366 → 2368)
export const KARAOKE_WORDS = [306, 314, 321, 331, 337, 346, 356, 362, 371, 381]; // reading pace ~3 words/s (motion.md § Karaoke)
export const KARAOKE_OUT = 404; // lib: exit 2556–2580, ~24 frames before the flash
export const FLASH2_AT = 440; // lib: green flash 2580–2595, then the call to action on black
// Call to action and address. lib: CTA 2596–2654 (~58 frames), hard cut to the address 2655, black at 2759
export const CTA_WORDS = [446, 450, 454, 462, 466];
export const ADDRESS_AT = 530;
export const BLACK_AT = 597;

export const CUTS = [ADDRESS_AT, BLACK_AT]; // planned hard cuts (both land on near-black)
// designed one-frame changes: words that pop in, the morph's size step (t 8), the wash and flash switches
export const STEPS = [...HOOK_WORDS.slice(1), WASH_AT, MORPH_AT + 8, FLASH1_AT, FLASH2_AT, ...CTA_WORDS]; // CTA words rise in whole (lib: no opacity)
export const STILLS = [20, 60, 100, 130, 170, 200, 222, 250, 300, 360, 420, 470, 540, 580];
export const THUMBNAIL = 250;
export const HOLD_END = 68; // the address settles 530–597
