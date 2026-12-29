import {AbsoluteFill} from 'remotion';
import {INTER_FACE, useFonts} from '../kit/fonts';
import {Lens} from '../kit/lens';
import {build} from './stage';
import {DURATION, FPS} from './timing';

const Film = ({samples = 12, res = 1}: {samples?: number; res?: number}) => {
  useFonts([INTER_FACE]);
  return <AbsoluteFill style={{background: '#000'}}><Lens grain={0.02} glow={0.35} vignette={0.25} build={build} samples={samples} res={res}/></AbsoluteFill>;
};
export const CUME = {id: 'cume', component: Film, durationInFrames: DURATION, fps: FPS, width: 1080, height: 1350, defaultProps: {samples: 12}};
