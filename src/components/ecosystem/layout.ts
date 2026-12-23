import type { EcosystemCategoryId, EcosystemLink } from "@/content/types";

export const MAP_W = 800;
export const MAP_H = 560;
export const CENTER = { x: MAP_W / 2, y: MAP_H / 2 };

/** Hexagonal arrangement around the language core. */
export const NODE_POSITIONS: Record<EcosystemCategoryId, { x: number; y: number }> = {
  frontend: { x: 150, y: 150 },
  backend: { x: 400, y: 72 },
  data: { x: 650, y: 150 },
  ai: { x: 650, y: 410 },
  cloud: { x: 400, y: 488 },
  tools: { x: 150, y: 410 },
};

/**
 * Quadratic curve between two nodes, bowed away from the centre so edges
 * never run through the core. Pairs facing each other across the core get a
 * stronger bend.
 */
export function edgePath(link: Pick<EcosystemLink, "from" | "to">): string {
  const a = NODE_POSITIONS[link.from];
  const b = NODE_POSITIONS[link.to];
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  const toMid = { x: mid.x - CENTER.x, y: mid.y - CENTER.y };
  const distFromCenter = Math.hypot(toMid.x, toMid.y);
  if (nx * toMid.x + ny * toMid.y < 0) {
    nx = -nx;
    ny = -ny;
  }
  const bend = distFromCenter < 110 ? 170 : 34;
  const cx = mid.x + nx * bend;
  const cy = mid.y + ny * bend;
  return `M ${a.x} ${a.y} Q ${Math.round(cx)} ${Math.round(cy)} ${b.x} ${b.y}`;
}

export const pct = (value: number, total: number) => `${(value / total) * 100}%`;
