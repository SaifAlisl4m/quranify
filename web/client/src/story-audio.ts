/* 0.3.0 — Audio Stories Integration.
   Paragraph timings for the recorded story narration, measured from
   the actual audio files at production time (each episode's
   story<N>-ep<M>.timings.json, generated with the MP3 itself).
   Keyed "<storyId>:<zero-based episode index>"; paragraph indexes
   align 1:1 with STORY_TALES[storyId].episodes[ep].paras. */
export type StoryEpisodeTiming = {
  duration: number;
  paras: { start: number; end: number }[];
};
export const STORY_AUDIO_TIMINGS: Record<string, StoryEpisodeTiming> = {
  "yunus:0": { duration: 97.696, paras: [{ start: 0.0, end: 18.456 }, { start: 19.156, end: 33.46 }, { start: 34.16, end: 54.464 }, { start: 55.164, end: 78.228 }, { start: 78.928, end: 97.696 }] },
  "yunus:1": { duration: 90.064, paras: [{ start: 0.0, end: 18.888 }, { start: 19.588, end: 36.292 }, { start: 36.992, end: 54.272 }, { start: 54.972, end: 72.804 }, { start: 73.504, end: 90.064 }] },
  "yunus:2": { duration: 73.932, paras: [{ start: 0.0, end: 16.8 }, { start: 17.5, end: 34.996 }, { start: 35.696, end: 53.912 }, { start: 54.612, end: 73.932 }] },
  "nuh:0": { duration: 112.748, paras: [{ start: 0.0, end: 20.64 }, { start: 21.34, end: 36.196 }, { start: 36.896, end: 57.2 }, { start: 57.9, end: 72.78 }, { start: 73.48, end: 96.328 }, { start: 97.028, end: 112.748 }] },
  "nuh:1": { duration: 87.064, paras: [{ start: 0.0, end: 16.08 }, { start: 16.78, end: 30.652 }, { start: 31.352, end: 51.536 }, { start: 52.236, end: 74.892 }, { start: 75.592, end: 87.064 }] },
  "nuh:2": { duration: 76.672, paras: [{ start: 0.0, end: 15.408 }, { start: 16.108, end: 32.572 }, { start: 33.272, end: 46.232 }, { start: 46.932, end: 62.892 }, { start: 63.592, end: 76.672 }] },
  "lut:0": { duration: 115.244, paras: [{ start: 0.0, end: 18.024 }, { start: 18.724, end: 38.476 }, { start: 39.176, end: 56.84 }, { start: 57.54, end: 77.748 }, { start: 78.448, end: 96.088 }, { start: 96.788, end: 115.244 }] },
  "lut:1": { duration: 60.996, paras: [{ start: 0.0, end: 15.024 }, { start: 15.724, end: 31.348 }, { start: 32.048, end: 48.416 }, { start: 49.116, end: 60.996 }] },
  "lut:2": { duration: 72.636, paras: [{ start: 0.0, end: 19.608 }, { start: 20.308, end: 35.86 }, { start: 36.56, end: 52.64 }, { start: 53.34, end: 72.636 }] },
};
