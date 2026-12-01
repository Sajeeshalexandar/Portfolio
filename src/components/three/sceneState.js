/**
 * Lightweight mutable bridge between DOM UI interactions and the 3D WebGL loop.
 * Avoids React re-renders inside useFrame while allowing 3D objects to react
 * to hover focus, intro progress, and active section transitions.
 */
export const sceneState = {
  hoverEnergy: 0,      // 0..1 smooth pulse when hovering interactive UI or 3D objects
  activeSkillIndex: -1,
  scrollProgress: 0,   // 0..1 normalized page scroll
  introDone: false,
};
