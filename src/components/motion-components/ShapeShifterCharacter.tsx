/**
 * Shape Shifter Character — a wireframe character that turns its head to follow
 * the cursor and changes body when you click it.
 *
 * The body is a real convex solid drawn in fake 3D: a rounded cube, a sphere or a
 * rounded triangular prism. Each is a gauge function (exactly 1 on the surface and
 * growing linearly along any ray from the centre), so the surface point in any
 * direction is simply that direction divided by the gauge. Turning the head is a
 * 3D rotation; the outline, the dashed guides through the face and the hatched eyes
 * are projected from the solid every frame, so they wrap and foreshorten like the
 * real thing. A click blends the current gauge into the next one, which keeps every
 * in-between body convex and smooth. Geometry is written straight to the SVG from a
 * requestAnimationFrame loop that sleeps once everything settles; React only
 * re-renders for the screen-reader announcement.
 */
"use client";

import React, { useEffect, useId, useRef, useState } from "react";

const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

export type CharacterShape = "cube" | "sphere" | "triangle";

export interface ShapeShifterCharacterProps {
  /** Body on first render. Each click moves on: cube → sphere → triangle → cube. */
  defaultShape?: CharacterShape;
  /** Turn the head toward the pointer anywhere on the page. */
  followCursor?: boolean;
  /** Show the dashed guides, the eye anchor points and the face centre. */
  showGuides?: boolean;
  /** Called after every change with the new shape. */
  onShapeChange?: (shape: CharacterShape) => void;
  className?: string;
}

const ORDER: readonly CharacterShape[] = ["cube", "sphere", "triangle"];
const NAMES: Record<CharacterShape, string> = {
  cube: "rounded cube",
  sphere: "sphere",
  triangle: "triangle",
};

// ── Solids ──────────────────────────────────────────────────────────────────

/** Outward normal (x, y, z) and its distance from the centre. */
type Plane = readonly [number, number, number, number];
type Solid =
  | { kind: "round"; radius: number }
  /** Planes blended with an L^k norm: k sets how round the edges are. */
  | { kind: "planes"; k: number; planes: readonly Plane[] };

const CUBE = 0.86;
const TRI_INRADIUS = 0.66;
/** Moves the triangle down so it sits in the middle of the frame, not on its centroid. */
const TRI_DROP = 0.3;
const TRI_DEPTH = 0.6;
const SIN60 = Math.sqrt(3) / 2;

const SOLIDS: readonly Solid[] = [
  {
    kind: "planes",
    k: 4,
    planes: [
      [1, 0, 0, CUBE], [-1, 0, 0, CUBE],
      [0, 1, 0, CUBE], [0, -1, 0, CUBE],
      [0, 0, 1, CUBE], [0, 0, -1, CUBE],
    ],
  },
  { kind: "round", radius: 0.96 },
  {
    kind: "planes",
    k: 5,
    planes: [
      [0, -1, 0, TRI_INRADIUS + TRI_DROP],
      [SIN60, 0.5, 0, TRI_INRADIUS - TRI_DROP / 2],
      [-SIN60, 0.5, 0, TRI_INRADIUS - TRI_DROP / 2],
      [0, 0, 1, TRI_DEPTH], [0, 0, -1, TRI_DEPTH],
    ],
  },
];

/** How much of each solid (same order as ORDER) the body currently is. */
type Weights = [number, number, number];

const onlyShape = (shape: CharacterShape): Weights =>
  ORDER.map((item) => (item === shape ? 1 : 0)) as Weights;

const ipow = (value: number, power: number) => {
  let result = 1;
  for (let i = 0; i < power; i++) result *= value;
  return result;
};

/** Blended gauge at (x, y, z); adds its gradient to `out` when given. */
function gauge(weights: Weights, x: number, y: number, z: number, out: Float64Array | null): number {
  if (out) out.fill(0);
  let total = 0;
  for (let i = 0; i < SOLIDS.length; i++) {
    const weight = weights[i];
    if (weight < 1e-4) continue;
    const solid = SOLIDS[i];
    if (solid.kind === "round") {
      const length = Math.hypot(x, y, z);
      total += (weight * length) / solid.radius;
      if (out) {
        const f = weight / (length * solid.radius);
        out[0] += f * x;
        out[1] += f * y;
        out[2] += f * z;
      }
      continue;
    }
    const { k, planes } = solid;
    let sum = 0;
    for (const [nx, ny, nz, offset] of planes) {
      const t = (nx * x + ny * y + nz * z) / offset;
      if (t > 0) sum += ipow(t, k);
    }
    const g = Math.pow(sum, 1 / k);
    total += weight * g;
    if (out) {
      const f = weight / ipow(g, k - 1);
      for (const [nx, ny, nz, offset] of planes) {
        const t = (nx * x + ny * y + nz * z) / offset;
        if (t <= 0) continue;
        const c = (f * ipow(t, k - 1)) / offset;
        out[0] += c * nx;
        out[1] += c * ny;
        out[2] += c * nz;
      }
    }
  }
  return total;
}

// ── Body-space geometry (changes only when the shape or the eyes change) ──────

const GUIDE_STEPS = 48;
const EYE_POINTS = 54;
const ANCHOR_EVERY = 3;
const EYES = [-0.23, 0.23];
const EYE_Y = 0.03;
const EYE_HALF_WIDTH = 0.095;
const EYE_HALF_HEIGHT = 0.21;

/** Points along four half-curves from the face centre: up, down, right, left. */
type Guides = { points: Float64Array; normals: Float64Array }[];

function buildGuides(weights: Weights): Guides {
  const grad = new Float64Array(3);
  const directions: ((s: number, c: number) => [number, number, number])[] = [
    (s, c) => [0, s, c],
    (s, c) => [0, -s, c],
    (s, c) => [s, 0, c],
    (s, c) => [-s, 0, c],
  ];
  return directions.map((direction) => {
    const points = new Float64Array((GUIDE_STEPS + 1) * 3);
    const normals = new Float64Array((GUIDE_STEPS + 1) * 3);
    for (let i = 0; i <= GUIDE_STEPS; i++) {
      const angle = (i / GUIDE_STEPS) * Math.PI;
      const [x, y, z] = direction(Math.sin(angle), Math.cos(angle));
      const g = gauge(weights, x, y, z, grad);
      points.set([x / g, y / g, z / g], i * 3);
      normals.set(grad, i * 3);
    }
    return { points, normals };
  });
}

/** Depth of the front surface straight behind (u, v) on the face. */
function surfaceDepth(weights: Weights, u: number, v: number) {
  let lo = 0;
  let hi = 1.6;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (gauge(weights, u, v, mid, null) < 1) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** A vertical capsule, `open` squashing it toward its middle for blinks. */
function eyeOutline(cx: number, open: number): [number, number][] {
  const r = EYE_HALF_WIDTH;
  const straight = 2 * (EYE_HALF_HEIGHT - r);
  const arc = Math.PI * r;
  const total = 2 * straight + 2 * arc;
  const top = EYE_HALF_HEIGHT - r;
  const points: [number, number][] = [];
  for (let i = 0; i < EYE_POINTS; i++) {
    let s = (i / EYE_POINTS) * total;
    let u: number;
    let v: number;
    if (s < arc) {
      const angle = Math.PI - s / r;
      [u, v] = [r * Math.cos(angle), top + r * Math.sin(angle)];
    } else if ((s -= arc) < straight) {
      [u, v] = [r, top - s];
    } else if ((s -= straight) < arc) {
      const angle = -s / r;
      [u, v] = [r * Math.cos(angle), -top + r * Math.sin(angle)];
    } else {
      s -= arc;
      [u, v] = [-r, -top + s];
    }
    points.push([cx + u, EYE_Y + v * open]);
  }
  return points;
}

function buildEyes(weights: Weights, open: number): Float64Array[] {
  return EYES.map((cx) => {
    const outline = eyeOutline(cx, open);
    const points = new Float64Array(outline.length * 3);
    outline.forEach(([u, v], i) => points.set([u, v, surfaceDepth(weights, u, v)], i * 3));
    return points;
  });
}

// ── Projection ──────────────────────────────────────────────────────────────

const VIEW = 400;
const CENTER = VIEW / 2;
const SCALE = 118;
const SILHOUETTE_STEPS = 120;
/** Pose before the pointer moves: looking up and to the right, as drawn. */
const REST = { yaw: 0.25, pitch: 0.38 };
const MAX_YAW = 0.66;
const MAX_PITCH = 0.55;

type Basis = { e1: number[]; e2: number[]; view: number[] };

/** Body-space directions of screen right, screen up and toward the viewer. */
function basis(yaw: number, pitch: number): Basis {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  return { e1: [cy, -sy * sp, sy * cp], e2: [0, cp, sp], view: [-sy, -cy * sp, cy * cp] };
}

const n2 = (value: number) => (Math.round(value * 100) / 100).toString();
const toX = (x: number) => CENTER + SCALE * x;
const toY = (y: number) => CENTER - SCALE * y;

/**
 * The outline, found per screen direction: on the half-plane through the view axis,
 * the silhouette is where the surface normal turns side-on to the viewer.
 */
function silhouette(weights: Weights, { e1, e2, view }: Basis, previous: Float64Array): string {
  const grad = new Float64Array(3);
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i < SILHOUETTE_STEPS; i++) {
    const phi = (i / SILHOUETTE_STEPS) * Math.PI * 2;
    const [cphi, sphi] = [Math.cos(phi), Math.sin(phi)];
    const ux = cphi * e1[0] + sphi * e2[0];
    const uy = cphi * e1[1] + sphi * e2[1];
    const uz = cphi * e1[2] + sphi * e2[2];
    const facing = (psi: number) => {
      const [c, s] = [Math.cos(psi), Math.sin(psi)];
      gauge(weights, c * view[0] + s * ux, c * view[1] + s * uy, c * view[2] + s * uz, grad);
      return grad[0] * view[0] + grad[1] * view[1] + grad[2] * view[2];
    };
    // Start near last frame's answer; fall back to the whole half-plane.
    let lo = Math.max(0, previous[i] - 0.15);
    let hi = Math.min(Math.PI, previous[i] + 0.15);
    let steps = 9;
    if (!(previous[i] > 0 && facing(lo) > 0 && facing(hi) < 0)) {
      [lo, hi, steps] = [0, Math.PI, 15];
    }
    for (let step = 0; step < steps; step++) {
      const mid = (lo + hi) / 2;
      if (facing(mid) > 0) lo = mid;
      else hi = mid;
    }
    const psi = (lo + hi) / 2;
    previous[i] = psi;
    const [c, s] = [Math.cos(psi), Math.sin(psi)];
    const radius = s / gauge(weights, c * view[0] + s * ux, c * view[1] + s * uy, c * view[2] + s * uz, null);
    xs.push(toX(radius * cphi));
    ys.push(toY(radius * sphi));
  }
  // Closed Catmull-Rom through the points.
  const n = xs.length;
  let d = `M${n2(xs[0])} ${n2(ys[0])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [(i - 1 + n) % n, i, (i + 1) % n, (i + 2) % n];
    d += `C${n2(xs[b] + (xs[c] - xs[a]) / 6)} ${n2(ys[b] + (ys[c] - ys[a]) / 6)} ${n2(xs[c] - (xs[e] - xs[b]) / 6)} ${n2(ys[c] - (ys[e] - ys[b]) / 6)} ${n2(xs[c])} ${n2(ys[c])}`;
  }
  return `${d}Z`;
}

/** Each guide runs from the face centre to where it turns away, so dashes stay put. */
function guidePath(guides: Guides, { e1, e2, view }: Basis): string {
  let d = "";
  const project = (x: number, y: number, z: number) =>
    `${n2(toX(x * e1[0] + y * e1[1] + z * e1[2]))} ${n2(toY(x * e2[0] + y * e2[1] + z * e2[2]))}`;
  for (const { points, normals } of guides) {
    let previousFacing = 0;
    for (let i = 0; i <= GUIDE_STEPS; i++) {
      const o = i * 3;
      const facing = normals[o] * view[0] + normals[o + 1] * view[1] + normals[o + 2] * view[2];
      if (facing <= 0) {
        if (i > 0) {
          const t = previousFacing / (previousFacing - facing);
          const p = o - 3;
          d += `L${project(
            points[p] + (points[o] - points[p]) * t,
            points[p + 1] + (points[o + 1] - points[p + 1]) * t,
            points[p + 2] + (points[o + 2] - points[p + 2]) * t,
          )}`;
        }
        break;
      }
      d += `${i === 0 ? "M" : "L"}${project(points[o], points[o + 1], points[o + 2])}`;
      previousFacing = facing;
    }
  }
  return d;
}

function projectPoints(points: Float64Array, { e1, e2 }: Basis): number[] {
  const out: number[] = [];
  for (let o = 0; o < points.length; o += 3) {
    const [x, y, z] = [points[o], points[o + 1], points[o + 2]];
    out.push(toX(x * e1[0] + y * e1[1] + z * e1[2]), toY(x * e2[0] + y * e2[1] + z * e2[2]));
  }
  return out;
}

const polygon = (xy: number[]) => {
  let d = "";
  for (let i = 0; i < xy.length; i += 2) d += `${i ? "L" : "M"}${n2(xy[i])} ${n2(xy[i + 1])}`;
  return `${d}Z`;
};

// ── Animation state ─────────────────────────────────────────────────────────

const HEAD = { stiffness: 110, damping: 17 };
const SQUISH = { stiffness: 340, damping: 15 };
const MORPH_MS = 680;
const BLINK_MS = 190;

type Sim = {
  yaw: number; yawV: number; yawTo: number;
  pitch: number; pitchV: number; pitchTo: number;
  squish: number; squishV: number; squishTo: number;
  weights: Weights; from: Weights; to: Weights; morphStart: number;
  blinkStart: number;
  eyesOpen: number;
  geometryFor: string;
  guides: Guides; eyes: Float64Array[];
  silhouette: Float64Array;
};

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function initialSim(shape: CharacterShape): Sim {
  const weights = onlyShape(shape);
  return {
    yaw: REST.yaw, yawV: 0, yawTo: REST.yaw,
    pitch: REST.pitch, pitchV: 0, pitchTo: REST.pitch,
    squish: 0, squishV: 0, squishTo: 0,
    weights, from: weights, to: weights, morphStart: -1,
    blinkStart: -1,
    eyesOpen: 1,
    geometryFor: "",
    guides: [], eyes: [],
    silhouette: new Float64Array(SILHOUETTE_STEPS),
  };
}

type Frame = { body: string; guides: string; eyes: string[]; anchors: number[][]; center: [number, number] };

function computeFrame(sim: Sim): Frame {
  const key = `${sim.weights.map((w) => w.toFixed(4)).join()}|${sim.eyesOpen.toFixed(3)}`;
  if (key !== sim.geometryFor) {
    const shapeKey = key.split("|")[0];
    if (!sim.guides.length || !sim.geometryFor.startsWith(`${shapeKey}|`)) sim.guides = buildGuides(sim.weights);
    sim.eyes = buildEyes(sim.weights, sim.eyesOpen);
    sim.geometryFor = key;
  }
  const b = basis(sim.yaw, sim.pitch);
  const eyes = sim.eyes.map((points) => projectPoints(points, b));
  const depth = surfaceDepth(sim.weights, 0, 0);
  return {
    body: silhouette(sim.weights, b, sim.silhouette),
    guides: guidePath(sim.guides, b),
    eyes: eyes.map(polygon),
    anchors: eyes.map((xy) => xy.filter((_, i) => Math.floor(i / 2) % ANCHOR_EVERY === 0)),
    center: [toX(depth * b.e1[2]), toY(depth * b.e2[2])],
  };
}

const ANCHORS_PER_EYE = EYE_POINTS / ANCHOR_EVERY;

type Elements = {
  group: SVGGElement | null;
  body: SVGPathElement | null;
  guides: SVGPathElement | null;
  anchors: SVGGElement | null;
  center: SVGCircleElement | null;
};

type SpringConfig = { stiffness: number; damping: number };

const settled = (value: number, velocity: number, target: number) =>
  Math.abs(value - target) < 1e-4 && Math.abs(velocity) < 1e-4;

/** Owns the pose and the shape, and writes each frame straight to the SVG. */
class CharacterMotion {
  readonly first: Frame;
  private readonly sim: Sim;
  private readonly elements: Elements = { group: null, body: null, guides: null, anchors: null, center: null };
  private readonly eyes: (SVGPathElement | null)[] = [];
  private frame = 0;
  private last = 0;
  private reduced = false;

  constructor(shape: CharacterShape) {
    this.sim = initialSim(shape);
    this.first = computeFrame(this.sim);
  }

  attach<K extends keyof Elements>(key: K, node: Elements[K]) {
    this.elements[key] = node;
  }

  attachEye(index: number, node: SVGPathElement | null) {
    this.eyes[index] = node;
  }

  /** Reduced motion: no head turning, blinking or squish, and shape changes are instant. */
  setReducedMotion(reduced: boolean) {
    this.reduced = reduced;
    if (!reduced) return;
    const s = this.sim;
    Object.assign(s, {
      yaw: REST.yaw, yawV: 0, yawTo: REST.yaw,
      pitch: REST.pitch, pitchV: 0, pitchTo: REST.pitch,
      squish: 0, squishV: 0, squishTo: 0, blinkStart: -1,
    });
    if (s.morphStart >= 0) Object.assign(s, { weights: s.to, morphStart: -1 });
    this.wake();
  }

  look(yaw: number, pitch: number) {
    if (this.reduced) return;
    this.sim.yawTo = yaw;
    this.sim.pitchTo = pitch;
    this.wake();
  }

  rest() {
    this.sim.yawTo = REST.yaw;
    this.sim.pitchTo = REST.pitch;
    this.wake();
  }

  squeeze(amount: number) {
    if (this.reduced) return;
    this.sim.squishTo = amount;
    this.wake();
  }

  /** Released after a press: stretch past rest and wobble back. */
  bounce() {
    if (this.reduced) return;
    this.sim.squishTo = 0;
    this.sim.squishV = -1.9;
    this.wake();
  }

  blink() {
    if (this.reduced) return;
    this.sim.blinkStart = performance.now();
    this.wake();
  }

  morphTo(shape: CharacterShape) {
    const s = this.sim;
    const to = onlyShape(shape);
    if (to.every((w, i) => w === s.to[i])) return;
    s.from = [...s.weights] as Weights;
    s.to = to;
    if (this.reduced) {
      s.weights = to;
      s.morphStart = -1;
    } else {
      s.morphStart = performance.now();
    }
    this.wake();
  }

  wake() {
    if (!this.frame && typeof window !== "undefined") this.frame = requestAnimationFrame(this.tick);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.last = 0;
  }

  draw() {
    const s = this.sim;
    const next = computeFrame(s);
    const { group, body, guides, anchors, center } = this.elements;
    body?.setAttribute("d", next.body);
    guides?.setAttribute("d", next.guides);
    next.eyes.forEach((d, i) => {
      this.eyes[i * 2]?.setAttribute("d", d);
      this.eyes[i * 2 + 1]?.setAttribute("d", d);
    });
    if (anchors) {
      next.anchors.forEach((xy, eye) => {
        for (let i = 0; i < ANCHORS_PER_EYE; i++) {
          const circle = anchors.children[eye * ANCHORS_PER_EYE + i];
          circle?.setAttribute("cx", n2(xy[i * 2]));
          circle?.setAttribute("cy", n2(xy[i * 2 + 1]));
        }
      });
    }
    center?.setAttribute("cx", n2(next.center[0]));
    center?.setAttribute("cy", n2(next.center[1]));
    group?.setAttribute(
      "transform",
      `translate(${CENTER} ${CENTER}) scale(${(1 + s.squish).toFixed(4)} ${(1 - s.squish).toFixed(4)}) translate(${-CENTER} ${-CENTER})`,
    );
  }

  private tick = (now: number) => {
    const s = this.sim;
    const dt = Math.min((now - (this.last || now)) / 1000, 1 / 30);
    this.last = now;
    const spring = (value: number, velocity: number, target: number, { stiffness, damping }: SpringConfig) => {
      const v = velocity + (stiffness * (target - value) - damping * velocity) * dt;
      return [value + v * dt, v] as const;
    };
    [s.yaw, s.yawV] = spring(s.yaw, s.yawV, s.yawTo, HEAD);
    [s.pitch, s.pitchV] = spring(s.pitch, s.pitchV, s.pitchTo, HEAD);
    [s.squish, s.squishV] = spring(s.squish, s.squishV, s.squishTo, SQUISH);
    let busy =
      !settled(s.yaw, s.yawV, s.yawTo) ||
      !settled(s.pitch, s.pitchV, s.pitchTo) ||
      !settled(s.squish, s.squishV, s.squishTo);

    let open = 1;
    if (s.morphStart >= 0) {
      const t = Math.min((now - s.morphStart) / MORPH_MS, 1);
      const e = easeInOut(t);
      s.weights = s.from.map((w, i) => w + (s.to[i] - w) * e) as Weights;
      // Eyes squint shut through the change and open on the new body.
      open = Math.min(open, 1 - 0.75 * Math.sin(Math.PI * t));
      if (t >= 1) s.morphStart = -1;
      else busy = true;
    }
    if (s.blinkStart >= 0) {
      const t = Math.min((now - s.blinkStart) / BLINK_MS, 1);
      open = Math.min(open, 1 - 0.9 * Math.sin(Math.PI * t));
      if (t >= 1) s.blinkStart = -1;
      else busy = true;
    }
    s.eyesOpen = open;

    this.draw();
    if (busy) {
      this.frame = requestAnimationFrame(this.tick);
    } else {
      this.frame = 0;
      this.last = 0;
    }
  };
}

// ── Component ───────────────────────────────────────────────────────────────

export function ShapeShifterCharacter({
  defaultShape = "cube",
  followCursor = true,
  showGuides = true,
  onShapeChange,
  className,
}: ShapeShifterCharacterProps) {
  const hatchId = `hatch-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [shape, setShape] = useState<CharacterShape>(defaultShape);
  const [announcement, setAnnouncement] = useState("");
  // The admin preview and the docs can switch the starting shape.
  const [appliedDefault, setAppliedDefault] = useState(defaultShape);
  if (defaultShape !== appliedDefault) {
    setAppliedDefault(defaultShape);
    setShape(defaultShape);
  }
  // The first frame is server markup; after mount the loop owns these attributes.
  const [motion] = useState(() => new CharacterMotion(defaultShape));
  const first = motion.first;
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    motion.draw();
    return () => motion.stop();
  }, [motion]);

  useEffect(() => {
    motion.morphTo(shape);
  }, [motion, shape]);

  useEffect(() => {
    motion.wake();
  }, [motion, showGuides]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => motion.setReducedMotion(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [motion]);

  useEffect(() => {
    if (!followCursor) {
      motion.rest();
      return;
    }
    const look = (event: PointerEvent) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const size = Math.max(rect.width, 1);
      const dx = (event.clientX - (rect.left + rect.width / 2)) / size;
      const dy = (event.clientY - (rect.top + rect.height / 2)) / size;
      motion.look(Math.tanh(dx * 1.1) * MAX_YAW, Math.tanh(-dy * 1.1) * MAX_PITCH);
    };
    // Leaving the window (relatedTarget is null) or switching away settles back to rest.
    const leave = (event: PointerEvent) => {
      if (!event.relatedTarget) motion.rest();
    };
    const blur = () => motion.rest();
    window.addEventListener("pointermove", look, { passive: true });
    document.addEventListener("pointerout", leave);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("pointermove", look);
      document.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", blur);
    };
  }, [followCursor, motion]);

  useEffect(() => {
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (!document.hidden) motion.blink();
        schedule();
      }, 2600 + Math.random() * 3200);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [motion]);

  const handleClick = () => {
    const next = ORDER[(ORDER.indexOf(shape) + 1) % ORDER.length];
    setShape(next);
    motion.bounce();
    setAnnouncement(`Now a ${NAMES[next]}`);
    onShapeChange?.(next);
  };

  return (
    <div className={cn("relative flex w-full items-center justify-center", className)}>
      <button
        type="button"
        onClick={handleClick}
        onPointerDown={() => motion.squeeze(0.05)}
        onPointerUp={() => motion.squeeze(0)}
        onPointerLeave={() => motion.squeeze(0)}
        onPointerCancel={() => motion.squeeze(0)}
        aria-label={`Change the character's shape. It is a ${NAMES[shape]}.`}
        className="block aspect-square w-full max-w-[360px] cursor-pointer touch-manipulation select-none rounded-[32px] outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-[#1f2123]/30 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW} ${VIEW}`}
          className="block h-full w-full overflow-visible"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <pattern id={hatchId} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="2.5" y1="0" x2="2.5" y2="5" stroke="#c4c4c4" strokeWidth="1.1" />
            </pattern>
          </defs>
          <g ref={(node) => motion.attach("group", node)}>
            <path
              ref={(node) => motion.attach("body", node)}
              d={first.body}
              fill="#ffffff"
              stroke="#6f6f6f"
              strokeWidth="1.6"
              strokeLinejoin="round"
              suppressHydrationWarning
            />
            {showGuides && (
              <path
                ref={(node) => motion.attach("guides", node)}
                d={first.guides}
                fill="none"
                stroke="#ababab"
                strokeWidth="1.3"
                strokeDasharray="4 4"
                strokeLinecap="round"
                suppressHydrationWarning
              />
            )}
            {first.eyes.map((d, i) => (
              <g key={i}>
                <path ref={(node) => motion.attachEye(i * 2, node)} d={d} fill="#ffffff" suppressHydrationWarning />
                <path
                  ref={(node) => motion.attachEye(i * 2 + 1, node)}
                  d={d}
                  fill={`url(#${hatchId})`}
                  stroke="#737373"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                  suppressHydrationWarning
                />
              </g>
            ))}
            {showGuides && (
              <>
                <g ref={(node) => motion.attach("anchors", node)} fill="#ffffff" stroke="#737373" strokeWidth="1.1">
                  {first.anchors.flatMap((xy, eye) =>
                    Array.from({ length: ANCHORS_PER_EYE }, (_, i) => (
                      <circle
                        key={`${eye}-${i}`}
                        cx={n2(xy[i * 2])}
                        cy={n2(xy[i * 2 + 1])}
                        r="2.5"
                        suppressHydrationWarning
                      />
                    )),
                  )}
                </g>
                <circle
                  ref={(node) => motion.attach("center", node)}
                  cx={n2(first.center[0])}
                  cy={n2(first.center[1])}
                  r="2.6"
                  fill="#ffffff"
                  stroke="#8a8a8a"
                  strokeWidth="1.1"
                  suppressHydrationWarning
                />
              </>
            )}
          </g>
        </svg>
      </button>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}

export default ShapeShifterCharacter;
