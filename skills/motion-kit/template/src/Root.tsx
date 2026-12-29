import {Composition} from 'remotion';
import {DEMO} from './demo/film';
import {STARTER3D} from './starter3d/film';
import {STARTERUI} from './starterui/film';
import {STARTER2D} from './starter2d/film';
import {withProbe} from './kit/probe';

// Every film in the project. Add one line per film folder (src/<id>/film.tsx exports its composition).
const FILMS = [DEMO, STARTER3D, STARTERUI, STARTER2D];

export const Root = () => (
  <>
    {FILMS.map(v => <Composition key={v.id} {...v} component={withProbe(v.component)}/>)}
  </>
);
