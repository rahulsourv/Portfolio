// Module-level flag: survives client-side navigation, resets on full reload.
// Lets the preloader play once per visit instead of every time Home mounts.
let played = false;

export const introPlayed = () => played;
export const markIntroPlayed = () => {
  played = true;
};
