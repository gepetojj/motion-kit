import {Lens} from '../kit/lens';
import {build} from './stage';
import {DURATION, FPS} from './timing';

const Film = () => <Lens build={build} glow={0.5} vignette={0.45}/>;
export const STARTERUI = {id: 'starterui', component: Film, durationInFrames: DURATION, fps: FPS, width: 1920, height: 1080};
