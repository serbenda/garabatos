import { segmentYAt, segmentXAt } from './geometry.js';

export const GRAVITY = 2000;
export const MAX_FALL = 1100;

// Moves a body one step and resolves it against the segments.
// Floors are one-way (you land on them from above); steep segments are walls.
export function stepBody(body, dt, segments) {
  const wasGrounded = body.onGround;
  body.vy = Math.min(body.vy + GRAVITY * dt, MAX_FALL);

  // Horizontal move, then walls.
  const prevX = body.x;
  body.x += body.vx * dt;
  body.hitWall = false;
  for (const seg of segments) {
    if (!seg.wall) continue;
    for (const sy of [body.y + 6, body.y + body.h / 2, body.y + body.h - 6]) {
      const wx = segmentXAt(seg, sy);
      if (wx === null) continue;
      if (wx > body.x && wx < body.x + body.w) {
        const prevCenter = prevX + body.w / 2;
        body.x = prevCenter < wx ? wx - body.w - 0.01 : wx + 0.01;
        body.vx = 0;
        body.hitWall = true;
        break;
      }
    }
  }

  // Vertical move, then floors.
  const prevBottom = body.y + body.h;
  body.y += body.vy * dt;
  const bottom = body.y + body.h;
  const tolerance = wasGrounded ? 10 : 4;
  let floorY = null;
  if (body.vy >= 0) {
    for (const seg of segments) {
      if (seg.wall) continue;
      for (const sx of [body.x + 4, body.x + body.w / 2, body.x + body.w - 4]) {
        const sy = segmentYAt(seg, sx);
        if (sy === null) continue;
        if (prevBottom <= sy + tolerance && bottom >= sy - (wasGrounded ? tolerance : 0)) {
          if (floorY === null || sy < floorY) floorY = sy;
        }
      }
    }
  }
  if (floorY !== null) {
    body.y = floorY - body.h;
    body.vy = 0;
    body.onGround = true;
  } else {
    body.onGround = false;
  }
  return body;
}
