import {Lens} from '../kit/lens';
import {build} from './stage';
import {DURATION, FPS} from './timing';

const Film = () => <Lens build={build} grain={0.018} glow={0.28} vignette={0.2}/>;
export const HAVAIANAS = {id: 'havaianas', component: Film, durationInFrames: DURATION, fps: FPS, width: 1080, height: 1920};
export const HAVAIANAS_A = {...HAVAIANAS, id: 'havaianas-a'};
