// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  sfx_volume: { value: 3.2, min: 0, max: 4, step: 0.1 },             // every effect but the win fanfare
  music_volume: { value: 1.2, min: 0, max: 2, step: 0.1 },        // against the effects; volume moves both
  music_duck: { value: 0.12, min: 0, max: 1, step: 0.02 },        // how much of the music is left under the win fanfare
  music_tempo: { value: 122, min: 80, max: 160, step: 2 },         // beats a minute
  step_time: { value: 0.12, min: 0.05, max: 0.3, step: 0.01 },    // seconds to slide one square
  repeat_delay: { value: 0.3, min: 0.1, max: 0.8, step: 0.02 },   // seconds an arrow is held before it starts repeating; higher stops overshooting
  repeat_every: { value: 0.18, min: 0.08, max: 0.5, step: 0.01 }, // seconds between steps while it repeats
  bump_time: { value: 0.14, min: 0.05, max: 0.3, step: 0.01 },    // seconds of the nudge against something solid
  door_time: { value: 0.18, min: 0.05, max: 0.6, step: 0.01 },    // seconds for a door to slide open or shut
  exit_time: { value: 0.9, min: 0.2, max: 2, step: 0.05 },        // seconds for the key to fly over, the lock to drop and the exit to swing open
  exit_shut: { value: 0.3, min: 0.1, max: 1, step: 0.05 },        // seconds for it to shut and lock again
  star3_ratio: { value: 1.15, min: 1, max: 2, step: 0.05 },       // 3 stars: steps up to par x this, rounded up
  star2_ratio: { value: 1.6, min: 1, max: 4, step: 0.05 },        // 2 stars: steps up to par x this, rounded up
  dead_check: { value: 8, min: 0, max: 60, step: 1 },             // placements the stuck check looks at each step; 0 turns it off
  dead_limit: { value: 12000, min: 1000, max: 60000, step: 1000 }, // the stuck check gives up, saying nothing, past this many
  beam_width: { value: 7, min: 2, max: 16, step: 1 },             // light width, in 1/64 of a square
};
