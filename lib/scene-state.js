// Plain mutable state shared between the DOM (sections, preloader) and the WebGL scene.
// Read every frame inside useFrame, so no React re-renders are involved.
export const sceneState = {
  // set by Home once the preloader lifts; the scene then plays its intro (lid opens, camera settles)
  ready: false,
  // 0 → 1, tweened by the scene when `ready` flips
  intro: 0,
  // index of the project shown on the laptop screen, or -1 for the code editor
  project: -1,
  // what the big TV shows instead: "j:<i>" journey page, "s:<i>" stack page, or null
  screen: null,
  // the Stack chapter: are bench pieces clickable, which one is hovered, which layer is selected
  stack: { active: false, hover: null, selected: 0 },
  // normalised pointer position (-1…1), for camera parallax
  pointer: { x: 0, y: 0 },
};
