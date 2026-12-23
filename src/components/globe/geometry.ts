import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  LatheGeometry,
  Path,
  RingGeometry,
  Shape,
  SphereGeometry,
  Vector2,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Place = { at?: [number, number, number]; turn?: number; tiltX?: number; tiltZ?: number };

/** Gives a geometry one flat color and a position, ready to be merged into a single draw call. */
function part(source: BufferGeometry, color: string, { at = [0, 0, 0], turn = 0, tiltX = 0, tiltZ = 0 }: Place = {}) {
  const geometry = source.index ? source.toNonIndexed() : source;
  geometry.deleteAttribute("uv");
  if (tiltX) geometry.rotateX(tiltX);
  if (tiltZ) geometry.rotateZ(tiltZ);
  if (turn) geometry.rotateY(turn);
  geometry.translate(...at);
  const { r, g, b } = new Color(color);
  const count = geometry.getAttribute("position").count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3);
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  return geometry;
}

const merge = (parts: BufferGeometry[]) => {
  const merged = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return merged;
};

export const GROUND = -0.46;

/** Gentle hills, flat under the house. */
export function groundHeight(x: number, z: number) {
  const flat = Math.min(1, Math.max(0, (Math.hypot(x, z) - 0.36) / 0.3));
  const hills = Math.sin(x * 4.1 + 0.6) * 0.03 + Math.cos(z * 4.7 + x * 2) * 0.028 + 0.03;
  return GROUND + hills * flat;
}

export function buildSnowField(detail: number) {
  const top = new RingGeometry(0.0001, 0.888, detail, Math.round(detail / 2));
  top.rotateX(-Math.PI / 2);
  const p = top.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const edge = Math.min(1, (0.888 - Math.hypot(x, z)) / 0.12);
    p.setY(i, GROUND + (groundHeight(x, z) - GROUND) * edge);
  }
  top.computeVertexNormals();
  // Packed snow under the surface, following the glass.
  const theta = Math.acos(GROUND / 0.985);
  const under = new SphereGeometry(0.985, detail, 14, 0, Math.PI * 2, theta - 0.01, Math.PI - theta);
  return mergeGeometries([top, under]);
}

const SNOW = "#e6ebf2";
const WALL = "#493423";
const WALL_DARK = "#2b170c";
const TIMBER = "#2c190e";

const roofSlab = (depth: number, thickness: number, half: number, rise: number, overhang: number) => {
  const s = new Shape();
  const ex = half + overhang;
  const ey = -(overhang * rise) / half;
  s.moveTo(-ex, ey);
  s.lineTo(0, rise);
  s.lineTo(ex, ey);
  s.quadraticCurveTo(ex + thickness * 0.5, ey + thickness * 0.5, ex, ey + thickness);
  s.quadraticCurveTo(half * 0.35, rise + thickness * 0.55, 0, rise + thickness * 1.15);
  s.quadraticCurveTo(-half * 0.35, rise + thickness * 0.55, -ex, ey + thickness);
  s.quadraticCurveTo(-ex - thickness * 0.5, ey + thickness * 0.5, -ex, ey);
  const g = new ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSize: thickness * 0.22,
    bevelThickness: thickness * 0.3,
    bevelSegments: 3,
    curveSegments: 8,
  });
  g.translate(0, 0, -depth / 2);
  return g;
};

export const HOUSE = { half: 0.27, wall: 0.27, rise: 0.27, depth: 0.42 };

/** The gable faces the viewer: a door, two windows and one round window under the roof. */
export function buildHouse() {
  const { half, wall, rise, depth } = HOUSE;
  const y0 = GROUND - 0.01;
  const front = depth / 2;
  const body = new Shape();
  body.moveTo(-half, 0);
  body.lineTo(half, 0);
  body.lineTo(half, wall);
  body.lineTo(0, wall + rise);
  body.lineTo(-half, wall);
  body.closePath();
  const walls = new ExtrudeGeometry(body, { depth, bevelEnabled: false });
  walls.translate(0, 0, -depth / 2);

  const parts = [part(walls, WALL, { at: [0, y0, 0] })];
  // Log lines on the front and sides.
  for (let i = 1; i < 7; i++) {
    const y = y0 + i * 0.039;
    parts.push(part(new BoxGeometry(half * 2 + 0.008, 0.006, depth + 0.008), WALL_DARK, { at: [0, y, 0] }));
  }
  for (const x of [-half, half])
    for (const z of [-front, front])
      parts.push(part(new BoxGeometry(0.032, wall, 0.032), TIMBER, { at: [x, y0 + wall / 2, z] }));

  parts.push(part(roofSlab(depth + 0.1, 0.02, half, rise, 0.075), TIMBER, { at: [0, y0 + wall, 0] }));
  parts.push(part(roofSlab(depth + 0.13, 0.062, half, rise, 0.085), SNOW, { at: [0, y0 + wall + 0.022, 0] }));

  // Chimney with a snow cap.
  parts.push(part(new BoxGeometry(0.085, 0.24, 0.085), "#54402f", { at: [0.15, y0 + wall + 0.23, -0.07] }));
  parts.push(part(new CylinderGeometry(0.05, 0.062, 0.035, 14), SNOW, { at: [0.15, y0 + wall + 0.362, -0.07] }));

  // Door, frame, step and wreath.
  parts.push(part(new BoxGeometry(0.128, 0.2, 0.02), TIMBER, { at: [0, y0 + 0.1, front + 0.004] }));
  parts.push(part(new BoxGeometry(0.1, 0.182, 0.022), "#3b2414", { at: [0, y0 + 0.091, front + 0.009] }));
  parts.push(part(new SphereGeometry(0.008, 10, 8), "#ffcb7a", { at: [0.034, y0 + 0.085, front + 0.024] }));
  parts.push(part(new BoxGeometry(0.17, 0.02, 0.07), SNOW, { at: [0, y0 + 0.012, front + 0.04] }));

  // Window sills with a little snow on them.
  for (const x of [-0.165, 0.165]) {
    parts.push(part(new BoxGeometry(0.125, 0.012, 0.034), TIMBER, { at: [x, y0 + 0.074, front + 0.014] }));
    parts.push(part(new BoxGeometry(0.118, 0.012, 0.03), SNOW, { at: [x, y0 + 0.085, front + 0.015] }));
  }
  return merge(parts);
}

export type Pane = { at: [number, number, number]; turn: number; size: [number, number]; round?: boolean };

export const PANES: Pane[] = [
  { at: [-0.165, GROUND + 0.14, HOUSE.depth / 2 + 0.006], turn: 0, size: [0.1, 0.115] },
  { at: [0.165, GROUND + 0.14, HOUSE.depth / 2 + 0.006], turn: 0, size: [0.1, 0.115] },
  { at: [0, GROUND + 0.34, HOUSE.depth / 2 + 0.006], turn: 0, size: [0.098, 0.098], round: true },
  { at: [HOUSE.half + 0.006, GROUND + 0.14, 0.08], turn: Math.PI / 2, size: [0.1, 0.115] },
  { at: [HOUSE.half + 0.006, GROUND + 0.14, -0.09], turn: Math.PI / 2, size: [0.1, 0.115] },
  { at: [-HOUSE.half - 0.006, GROUND + 0.14, 0.08], turn: -Math.PI / 2, size: [0.1, 0.115] },
  { at: [-HOUSE.half - 0.006, GROUND + 0.14, -0.09], turn: -Math.PI / 2, size: [0.1, 0.115] },
];

export function buildPanes() {
  return PANES.map(({ at, turn, size, round }) => {
    const g = round ? new CircleGeometry(size[0] / 2, 28) : new BoxGeometry(size[0], size[1], 0.004);
    g.rotateY(turn);
    g.translate(...at);
    return g.toNonIndexed();
  }).reduce((all, g) => mergeGeometries([all, g]));
}

/** Dark bars and frames in front of the lit panes. */
export function buildFrames() {
  const parts: BufferGeometry[] = [];
  for (const { at, turn, size, round } of PANES) {
    const [w, h] = size;
    const pieces = [new BoxGeometry(0.007, h, 0.012), new BoxGeometry(w, 0.007, 0.012)];
    if (round) {
      const ring = new Shape().absarc(0, 0, w / 2 + 0.012, 0, Math.PI * 2);
      ring.holes.push(new Path().absarc(0, 0, w / 2 - 0.002, 0, Math.PI * 2));
      pieces.push(new ExtrudeGeometry(ring, { depth: 0.012, bevelEnabled: false, curveSegments: 24 }) as never);
    } else {
      for (const s of [-1, 1]) {
        pieces.push(new BoxGeometry(0.012, h + 0.012, 0.016).translate((s * w) / 2, 0, 0) as BoxGeometry);
        pieces.push(new BoxGeometry(w + 0.012, 0.012, 0.016).translate(0, (s * h) / 2, 0) as BoxGeometry);
      }
    }
    for (const g of pieces) parts.push(part(g, TIMBER, { at, turn }));
  }
  return merge(parts);
}

function tree(x: number, z: number, scale: number, seed: number) {
  const parts: BufferGeometry[] = [];
  const y = groundHeight(x, z) - 0.01;
  parts.push(part(new CylinderGeometry(0.018 * scale, 0.024 * scale, 0.1 * scale, 8), TIMBER, { at: [x, y + 0.04 * scale, z] }));
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const k = 1 - i * 0.2;
    const radius = 0.165 * k * scale;
    const height = 0.2 * (1 - i * 0.08) * scale;
    const at: [number, number, number] = [x, y + (0.15 + i * 0.115) * scale, z];
    const ragged = (g: ConeGeometry, depth: number) => {
      const p = g.getAttribute("position");
      for (let v = 0; v < p.count; v++) {
        const r = Math.hypot(p.getX(v), p.getZ(v));
        if (r < radius * 0.35) continue;
        const a = Math.atan2(p.getZ(v), p.getX(v));
        const wave = Math.sin(a * 9 + seed + i * 2) * depth;
        p.setX(v, p.getX(v) * (1 + wave));
        p.setZ(v, p.getZ(v) * (1 + wave));
        p.setY(v, p.getY(v) - Math.abs(wave) * 0.1 * scale);
      }
      return g;
    };
    const green = ragged(new ConeGeometry(radius, height, 40, 3), 0.13);
    parts.push(part(green, i % 2 ? "#1f4d40" : "#183f33", { at }));
    const cap = ragged(new ConeGeometry(radius * 0.76, height * 0.74, 40, 3), 0.22);
    parts.push(part(cap, SNOW, { at: [at[0], at[1] + height * 0.175, at[2]] }));
  }
  return parts;
}

export function buildScenery() {
  const parts = [
    ...tree(-0.52, 0.02, 1.12, 1),
    ...tree(0.56, -0.12, 1.3, 4),
    ...tree(-0.36, -0.46, 1.5, 2),
    ...tree(0.2, -0.56, 1.35, 7),
    ...tree(0.6, 0.27, 0.62, 5),
    ...tree(-0.6, 0.33, 0.52, 3),
  ];
  // A low fence around the garden, open at the path.
  const posts = 17;
  for (let i = 0; i < posts; i++) {
    const angle = Math.PI * (0.12 + (0.76 * i) / (posts - 1));
    if (Math.abs(angle - Math.PI / 2) < 0.17) continue;
    const x = Math.cos(angle) * 0.67;
    const z = Math.sin(angle) * 0.67;
    const y = groundHeight(x, z);
    parts.push(part(new BoxGeometry(0.024, 0.12, 0.02), "#5b3a21", { at: [x, y + 0.045, z], turn: -angle + Math.PI / 2 }));
    parts.push(part(new SphereGeometry(0.018, 10, 6), SNOW, { at: [x, y + 0.107, z] }));
    const next = Math.PI * (0.12 + (0.76 * (i + 1)) / (posts - 1));
    if (i < posts - 1 && Math.abs(next - Math.PI / 2) >= 0.17) {
      const mid = (angle + next) / 2;
      const mx = Math.cos(mid) * 0.665;
      const mz = Math.sin(mid) * 0.665;
      parts.push(
        part(new BoxGeometry(0.1, 0.014, 0.01), "#5b3a21", { at: [mx, groundHeight(mx, mz) + 0.062, mz], turn: -mid + Math.PI / 2 }),
      );
    }
  }
  // Stepping stones from the door to the gate.
  for (let i = 0; i < 5; i++) {
    const z = 0.34 + i * 0.09;
    const x = Math.sin(i * 1.7) * 0.018;
    parts.push(part(new CylinderGeometry(0.03, 0.033, 0.012, 14), "#8a7763", { at: [x, groundHeight(x, z) + 0.004, z] }));
  }
  return merge(parts);
}

const curve = (points: [number, number][]) => points.map(([x, y]) => new Vector2(x, y));

/** Turned wooden base. */
export function buildBase(detail: number) {
  const profile = curve([
    [0, -0.66],
    [0.7, -0.66],
    [0.795, -0.67],
    [0.82, -0.7],
    [0.82, -0.755],
    [0.8, -0.785],
    [0.812, -0.84],
    [0.85, -0.95],
    [0.9, -1.06],
    [0.935, -1.14],
    [0.945, -1.18],
    [0.99, -1.2],
    [1.025, -1.23],
    [1.035, -1.275],
    [1.025, -1.33],
    [1.0, -1.36],
    [0, -1.36],
  ]);
  return new LatheGeometry(profile.reverse(), detail);
}

export function buildBrassRings(detail: number) {
  const ring = (radius: number, y: number, size: number) =>
    new LatheGeometry(
      Array.from({ length: 13 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return new Vector2(radius + Math.cos(a) * size, y + Math.sin(a) * size * 1.25);
      }),
      detail,
    );
  return mergeGeometries([ring(0.775, -0.652, 0.024), ring(0.957, -1.178, 0.014)]);
}

/** The keyhole shield from the logo, as a brass plate on the front of the base. */
export function buildPlate() {
  const s = new Shape();
  s.moveTo(0, 0.13);
  s.quadraticCurveTo(0.06, 0.105, 0.125, 0.108);
  s.lineTo(0.125, 0.02);
  s.bezierCurveTo(0.125, -0.07, 0.07, -0.125, 0, -0.155);
  s.bezierCurveTo(-0.07, -0.125, -0.125, -0.07, -0.125, 0.02);
  s.lineTo(-0.125, 0.108);
  s.quadraticCurveTo(-0.06, 0.105, 0, 0.13);
  const hole = new Path();
  hole.moveTo(-0.017, 0.0);
  hole.absarc(0, 0.032, 0.034, Math.PI * 1.32, -Math.PI * 0.32, true);
  hole.lineTo(0.03, -0.07);
  hole.lineTo(-0.03, -0.07);
  hole.closePath();
  s.holes.push(hole);
  return new ExtrudeGeometry(s, {
    depth: 0.014,
    bevelEnabled: true,
    bevelSize: 0.007,
    bevelThickness: 0.007,
    bevelSegments: 4,
    curveSegments: 20,
  });
}
