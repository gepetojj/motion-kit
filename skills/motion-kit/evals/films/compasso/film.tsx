import {Lens} from '../kit/lens';
import {build} from './stage';
import {DURATION, FPS} from './timing';

const Film = () => <Lens build={build} glow={0.12} vignette={0.22} grain={0.018} exposure={1.12}/>;
export const COMPASSO = {id: 'compasso', component: Film, durationInFrames: DURATION, fps: FPS, width: 1920, height: 1080};
