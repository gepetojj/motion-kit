import {AbsoluteFill} from 'remotion';
import {INTER_FACE, useFonts} from '../kit/fonts';
import {Lens} from '../kit/lens';
import {build} from './stage';
import {DURATION, FPS} from './timing';

const Film = ({samples = 12, res = 1}: {samples?: number; res?: number}) => {
  useFonts([INTER_FACE]);
  return <AbsoluteFill style={{background: '#000'}}><Lens build={build} samples={samples} res={res}/></AbsoluteFill>;
};
export const DOMINO = {id: 'domino', component: Film, durationInFrames: DURATION, fps: FPS, width: 1920, height: 1080, defaultProps: {samples: 12}};
