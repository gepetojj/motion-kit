// 120 BPM: a beat is 15 frames, a bar 60. Cuts of the coin, landings and headlines fall on beats or half beats.
export const FPS = 30, LIKE = 'ai-studio-voice';
export const HIT1 = 30; // the coin crosses the first border and loses a piece
export const HIT2 = 67; // the second
export const HIT3 = 105; // the third
export const WHOLE = 135; // the whole sentence is seen
export const DROP = 165; // the camera falls along the border, after the last piece
export const PAIR = 188; // the two friends
export const PUSH = 285; // both coins press the border from both sides
export const ASK = 330; // "e se ninguém atravessasse?"
export const SWAP = 390; // the coins move up and down
export const LAND = 420; // both land
export const PULL = 495; // out to all the borders
export const ALL = 533; // the pill
export const ALL2 = 585; // its second line
export const DIVE = 637; // into one border: Brazil and Europe
export const CARD = 655; // the quote
export const FEE = 720; // the piece, now with a price
export const PRESS = 752; // send
export const ARRIVE = 780; // lands on the other side
export const TILT = 825; // the border tilts
export const FLAG = 855; // it is the flag
export const LOGO_AT = 885; // the name
export const ROLL = 885; // the whole coin rolls over the last line
export const STOP = 933; // and is its full stop
export const DURATION = 990;
export const CUTS: number[] = [], STEPS: number[] = [692, 696, 703, 720, 729, 748, 749, 750, 751]; // digits of the amount, the fee, the press
export const TRANSITIONS = [[152, 200], [495, 530], [637, 669], [823, 857]];
export const STILLS = [6, 48, 140, 240, 285, 360, 405, 445, 560, 700, 745, 795, 841, 910, 975], THUMBNAIL = 975, HOLD_END = 45;
