import {Lens} from '../kit/lens';
import {build} from './stage';
import {DURATION, FPS} from './timing';

const Film = () => <Lens build={build}/>;
export const STARTER3D = {id: 'starter3d', component: Film, durationInFrames: DURATION, fps: FPS, width: 1080, height: 1920};
