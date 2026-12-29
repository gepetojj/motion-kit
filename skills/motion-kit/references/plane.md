# Tilted plane: filming UI as an object

For screens with thickness, raised parts, light and shadow, use `kit/panel.ts` (`interface.md`). This one is the lighter tool, in the DOM: long lists and text you must be able to edit.

Read this when a film shows screens, lists, diagrams or paper close up. Component: `template/src/kit/plane.tsx` (`Plane`, `Lifted`, `Extruded`, `mixPose`, `projectPose`). Seen in
`library/clerk-agent-metrics`, `linear-loops`, `clerk-userbutton`, `linear-orbit`.

## Why it works
A flat screenshot asks to be read. The same screen at 60° with a shallow lens asks to be looked at, hides what is not ready to be shown, and gives the camera somewhere to go.

## Pose
- `tilt` 54–69. Under 45 it looks like a tilted screenshot; over 70 the type stops being readable. `focal` 2400–3400.
- `spin` 30–55 runs lines of type diagonally across the frame. `roll` moves the near edge from the bottom to a side.
- Scale so that one word is 200–450 px wide and 3–6 items are in frame.
- The camera drifts at constant speed: 0.2–1 px per frame at 60 fps for macros. No ease.

## Focus
- On a plane, blur grows in a straight line with the distance to the focus line on screen. `Plane` computes it; set only `focus` and `aperture` (25–40 for macro, 10–15 for diagrams).
- Exactly one word or item is sharp. To move attention, animate `focus` over 40–60 frames at 60 fps with an ease in and out.

## Payoff
`mixPose(macro, wide, ease)` moves the camera back as a dolly. Measured ease: bezier (.01,.02,.39,1) over 377 frames at 60 fps. Lay the whole screen out once and film both shots from it,
so the numbers agree.

## Thickness
`Lifted` floats type over a dark surface. `Extruded` gives a button or letters depth, for one hero object. For tiles that turn, reflections or soft edge highlights, render a plate (`plates.md`).

## Check
- In a still, the sharp item is the one the shot is about.
- Type near the focus is crisp at 100%; if not, raise `res`.
- Render cost: draft with `aperture={0}`.
