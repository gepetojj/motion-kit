// The film's theme: one place for the brand's ground, ink and accent. Every kit component reads its colours here when no prop is given, so
// a film on a light ground needs no overrides. Without <ThemeProvider> the kit draws the measured dark film.
//
//   export const THEME = makeTheme({ground: '#f6f2ea', ink: '#17322b', accent: '#0f9d7a'});
//   <ThemeProvider theme={THEME}>…scenes, each starting with <Ground/>…</ThemeProvider>
import {createContext, useContext} from 'react';
import type {ReactNode} from 'react';
import {DARK} from './palette';
import type {Theme} from './palette';
export {DARK, makeTheme, mix, ratio} from './palette';
export type {Theme} from './palette';

const Ctx = createContext<Theme>(DARK);
export const useTheme = () => useContext(Ctx);
export const ThemeProvider = ({theme, children}: {theme: Theme; children: ReactNode}) => <Ctx.Provider value={theme}>{children}</Ctx.Provider>;
/** A full-frame layer of the theme's ground. */
export const Ground = ({color}: {color?: string}) => { const t = useTheme(); return <div style={{position: 'absolute', inset: 0, background: color ?? t.ground}}/>; };
