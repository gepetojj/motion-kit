/** Frames planned in timing.ts, as they fall in a draft drawn at a lower frame rate (`farm --step 2`): the first drawn frame at or after each. */
export const onVideo = (frames, fps, videoFps) => [...new Set(frames.map((f) => Math.ceil((f * videoFps) / fps - 1e-6)))];
