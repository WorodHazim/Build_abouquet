/** Clamp flower center (percent of canvas) so stems stay visually inside the stage. */
export function clampFlowerPosition(
  pos: { x: number; y: number },
  scale: number
): { x: number; y: number } {
  const margin = Math.min(24, 10 + scale * 12);
  return {
    x: Math.min(100 - margin, Math.max(margin, pos.x)),
    y: Math.min(100 - margin, Math.max(margin, pos.y)),
  };
}
