export const FPS = 30, DURATION = 600, LIKE = 'clerk-userbutton';
// the receipt arrives; it is read; the sale fills itself; the manager approves; the commission; the week; everything; the name
export const ARRIVE = -7, S2 = 80, SCAN = 88, LIFT = 120, S3 = 144, LAND = 160, CLICK = 220, S4 = 246, APPROVE = 280, S5 = 320, PAY = 340, S6 = 380, BLOCK = 420, S7 = 460, S8 = 520;
export const CUTS: number[] = [S2, S3, S4, S5, S6, S7], STEPS: number[] = [APPROVE, LAND, BLOCK], STILLS = [40, 112, 210, 292, 360, 430, 505, 580], THUMBNAIL = 292, HOLD_END = 60;
export const SAY: {at: number; to: number; text: string; right?: boolean}[] = [
  {at: S2 + 10, to: S3 - 6, text: 'A IA lê\no comprovante.'}, {at: S3 + 14, to: S4 - 8, text: 'A venda já\nvem pronta.'}, {at: S4 + 6, to: S5 - 4, text: 'O gestor\naprova.'}, {at: S5 + 8, to: S6 - 4, text: 'A comissão já\né da Carla.'},
];
