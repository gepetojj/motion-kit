// 100 BPM: a beat is 18 frames. The events fall on beats or half beats.
export const FPS = 30, LIKE = 'linear-orbit';
export const DRAW = 6; // the pencil goes down
export const DONE = 54; // the line is under the sentence
export const PULL = 66; // out to the whole book
export const PHONE = 80; // the phone comes over the page
export const SNAP = 126; // the photograph
export const LIST = 144; // the marked lines are three notes
export const CLOSE = 198; // the book closes
export const SHELF = 234; // it is one of many
export const LATER = 222; // months later
export const ASK = 252; // what was that line?
export const SEEK = 288; // the line runs under "sea"
export const DIVE = 318; // into the phone
export const TYPE = 351; // s, e, a
export const HITS = 369; // three lines come
export const TAP = 432; // this one
export const PAGE = 459; // the page opens around it, again
export const RUN = 504; // the line leaves the page
export const NAME = 522; // the name stands on it
export const TAG = 558; // find the line again
export const DURATION = 630;
export const CUTS: number[] = [], STEPS: number[] = [TYPE, TYPE + 6, TYPE + 12];
export const TRANSITIONS = [[SNAP - 1, SNAP + 6]];
export const STILLS = [30, 60, 104, 165, 214, 300, 415, 475, 515, 600], THUMBNAIL = 620, HOLD_END = 50;
