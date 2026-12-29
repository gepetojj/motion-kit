# Worked fitters from the ai-studio-voice clone

These are the section-specific measurement scripts that took the clone to the reference. They are **examples of method**, not
tools: paths, frame ranges and texts are hard-coded to that study (`work/reference.mp4`, `work/scratch/`, `work/marketing/`: relative to the folder you run them from; `full/sN/`, `video/src/clone/`), and
comments are in Portuguese. When a new reference needs the same kind of measurement, copy the closest one, read it, and adapt
it (paths through `scripts/study/_env.py`). The generic tools are in `scripts/study/` (see `references/tools.md`).

Section numbers: S1 hook and headline, S3 typing, S4 options, S5 product and karaoke wave, S6 clone a voice, S7 list and remix,
S8 proof and close (`references/library/ai-studio-voice/beats.md`).

## Text and type

| Script | What it measured |
|-|-|
| `bigfit_s1.py`, `giantfont.py` | font, weight and size of a large title by edge correlation in a sharp window |
| `giantfit.py`, `giantreg.py` | the giant title model per frame: blur per screen band, white and floor-colour gain, additive glow; fine registration with a sharp + halo two-scale model |
| `dof_s1.py`, `lineblur_s1.py`, `textblur_s1.py` | depth of field of a text line (blur per screen band, colour per piece), global blur and colour per word |
| `wordfit_s1.py`, `wordtrack_s1.py`, `wordscroll_s1.py`, `linetrack_s1.py`, `patchtrack_s1.py` | each word's position per frame in a rising or scrolling line |
| `fitsize.py`, `inkfit_s4.py`, `runfit_s6.py`, `ownfit_s6.py`, `linefit_s4.py`, `linefit_s7.py`, `linegrid_s7.py`, `textfit_s4.py`, `s5_textfit.py`, `s5_textfit2.py`, `s5_linefit.py`, `s5_ink.py`, `textw.py`, `fontmatch2.py` | size, tracking, x and baseline of a line from ink extents or correlation (variants for small, giant and world-image text) |
| `typesched.py` | how many characters are typed in each frame, from the ink tip or caret against HarfBuzz advances |
| `flyfit_s6.py`, `flyfit2_s6.py`, `flyfit3_s6.py`, `owndata_s6.py` | a word flying at the camera: curved plane, then flat plane with radial blur, then one homography per letter (the model that matched) |
| `s5_wordtrack.py`, `s5_wordbb.py`, `s5_wordoff.py` | per-word tracking and corrections in a kinetic line |
| `reveal_s6.py` | a label revealed by a moving gradient mask (ratio per column against the final frame) |
| `s8_karaoke.py`, `s8_karaoke2.py`, `s8_karfit.py`, `s8_wordpos.py`, `s8_capfit.py`, `s8_capfit2.py`, `s8_capprep.py`, `s8_textov.py` | karaoke: how lit each word is per frame (0 grey → 1 white), line opacity, caption position, blur and contrast |

## Camera and planes

| Script | What it measured |
|-|-|
| `direct.py`, `homog_s5.py`, `homfix.py`, `s5_eccfix.py`, `wcheck.py`, `elems.py` | camera by direct registration, homographies joined across a cut, residual corrections, element offsets in the camera's world |
| `s5_plane.py`, `s5_plane_exit.py`, `s5_plane_sil.py` | a tilted 3D panel: screen = K[R(θx,θy) | t], fitted by its dark silhouette |
| `s5_world.py` | unwarping reference frames into a base frame's world (now `scripts/study/unwarp.py`) |
| `boxfit.py` | a modal's box edges per frame in the world of a base frame |

## Cursor

| Script | What it measured |
|-|-|
| `cursor.py`, `curinit_s6.py`, `curtm_s6.py`, `s5_curtm.py`, `curfix_s7.py`, `curfit_s8.py`, `cursor2_s8.py` | cursor pose variants: centroid start, masked template match (blurred entries), fixed scale, recoloured cursor (mint core, cyan outline in S8) |

## Light, colour field and dots

| Script | What it measured |
|-|-|
| `meshfit_s1.py`, `s5_meshfit.py`, `s8_meshfit.py`, `meshview_s1.py`, `s8_orbmesh.py` | the background mesh with section layers subtracted, its SSIM as the player draws it, a fine local mesh around the orb |
| `light_s6.py` | blue-white light filling a card: colour as a function of intensity |
| `ringfit_s6.py` | blurred grey rings (an echo of a letter): ellipses with σ and amplitude per frame |
| `morph_s6.py`, `morphfit_s6.py`, `mfitexport_s6.py` | the neon morph (button → gradient bar → card): box, interior colours, rim and glow per frame |
| `dotfit_s1.py`, `dotsig_s1.py`, `diskfit_s1.py` | the orb's dots: disc ⊗ Gaussian profile, blur per frame, sharp dot centres, colours and radii |
| `s8_orbpeaks.py`, `s8_orbgeom.py` | orb geometry (lat/long dot sphere) fitted to detected peaks |
| `s8_dots.py`, `s8_dots2.py`, `s8_fit.py`, `s8_mp.py`, `s8_dotsbatch.py`, `s8_dotspack.py`, `s8_dotfit.py` | vectorising dotted light (orb, particles) as soft ellipse atoms with non-negative least squares or matching pursuit |
| `rowfit_s1.py`, `btnfit_s1.py`, `btnfit2_s1.py` | a row of overlapping circles; the "+" button: circle with affine gradient, rotated sharp "+" over a blurred ball |

## Waveform and lists

| Script | What it measured |
|-|-|
| `barfit_s1.py`, `s5_bars.py`, `s5_barcam.py`, `s5_barh.py`, `s5_barh2.py`, `s5_barfit.py`, `s5_buildC.py`, `s5_buildD.py` | waveform bars: line, spacing, phase, height per bar per frame; the bar model (rounded core, colour per bar, depth blur by distance from focus, additive glow) |
| `cards_s7.py`, `list_s7.py`, `listfit_s7.py`, `listfit2_s7.py`, `listfit3_s7.py` | a list in depth: card bands, levels and positions per frame, tracked with identity |
| `icontrack_s6.py`, `icontable_s6.py` | an icon (with the cursor on it) tracked by affine ECC |

## Comparison helpers (superseded by `scripts/study/`)

`ov.py`, `ssimr_s6.py`, `stillcmp_s1.py`, `s5_patchoff.py`, `s5_blurfit.py`, `blurshift_s7.py`, `s5_sweep.py`, `s3_zb.py`,
`s3_refit.sh`, `s6data.py`, `s8_prep.py`, `s8_aifit.py`, `s8_aizoom.py`: overlays, SSIM over a range, patch offsets, blur and
shift fits, a sweep with fixed base props, data packers for the Remotion sections, a zooming word's scale and centre.
