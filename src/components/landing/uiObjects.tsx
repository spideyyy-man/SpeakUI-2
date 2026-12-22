import { useEffect, useMemo, useRef, type Ref } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* Flat paper-and-ink drawing: palette colours only, no lighting, ink outlines. */
export const PALETTE = {
  paper: '#F7F7F2',
  stone: '#E8E8E2',
  gray: '#A5A59D',
  ink: '#101010',
  charcoal: '#333333',
  yellow: '#F5E642',
};

const mat = (color: string, extra: THREE.MeshBasicMaterialParameters = {}) =>
  new THREE.MeshBasicMaterial({ color, ...extra });

export const MAT = {
  paper: mat(PALETTE.paper),
  stone: mat(PALETTE.stone),
  gray: mat(PALETTE.gray),
  ink: mat(PALETTE.ink),
  charcoal: mat(PALETTE.charcoal),
  yellow: mat(PALETTE.yellow),
  pane: mat(PALETTE.stone, { transparent: true, opacity: 0.62, depthWrite: false }),
};
const LINE = new THREE.LineBasicMaterial({ color: PALETTE.ink });

type Face = 'paper' | 'yellow' | 'ink' | 'stone' | 'gray' | 'pane';
// Front face and side wall of an extruded slab; the side reads as the slab's thickness.
const FACES: Record<Face, THREE.Material[]> = {
  paper: [MAT.paper, MAT.stone],
  yellow: [MAT.yellow, MAT.ink],
  ink: [MAT.ink, MAT.charcoal],
  stone: [MAT.stone, MAT.gray],
  gray: [MAT.gray, MAT.charcoal],
  pane: [MAT.pane, MAT.pane],
};

const geometryCache = new Map<string, { body: THREE.ExtrudeGeometry; edges: THREE.EdgesGeometry }>();

function slabGeometry(w: number, h: number, d: number, r: number) {
  const key = `${w}|${h}|${d}|${r}`;
  const hit = geometryCache.get(key);
  if (hit) return hit;
  const rr = Math.min(r, w / 2, h / 2);
  const x = -w / 2;
  const y = -h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + rr, y);
  shape.lineTo(x + w - rr, y);
  shape.absarc(x + w - rr, y + rr, rr, -Math.PI / 2, 0, false);
  shape.lineTo(x + w, y + h - rr);
  shape.absarc(x + w - rr, y + h - rr, rr, 0, Math.PI / 2, false);
  shape.lineTo(x + rr, y + h);
  shape.absarc(x + rr, y + h - rr, rr, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + rr);
  shape.absarc(x + rr, y + rr, rr, Math.PI, Math.PI * 1.5, false);
  const body = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 8 });
  body.translate(0, 0, -d / 2);
  const entry = { body, edges: new THREE.EdgesGeometry(body, 30) };
  geometryCache.set(key, entry);
  return entry;
}

/** Frees every cached slab geometry; call when the scene that used them unmounts. */
export function disposeSlabCache() {
  for (const { body, edges } of geometryCache.values()) {
    body.dispose();
    edges.dispose();
  }
  geometryCache.clear();
}

interface SlabProps {
  w: number;
  h: number;
  d?: number;
  r?: number;
  face?: Face;
  edges?: boolean;
  position?: [number, number, number];
  rotation?: [number, number, number];
  ref?: Ref<THREE.Group>;
  meshRef?: Ref<THREE.Mesh>;
}

export function Slab({ w, h, d = 0.14, r = 0.06, face = 'paper', edges = true, position, rotation, ref, meshRef }: SlabProps) {
  const geo = slabGeometry(w, h, d, r);
  return (
    <group ref={ref} position={position} rotation={rotation}>
      <mesh ref={meshRef} geometry={geo.body} material={FACES[face]} />
      {edges && <lineSegments geometry={geo.edges} material={LINE} />}
    </group>
  );
}

/* ---------- timing helpers (pure, allocation-free) ---------- */
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** 0→1→0 over one period: on between `inAt` and `outAt` (fractions of the period). */
const pulse = (t: number, period: number, inAt = 0.15, outAt = 0.65) => {
  const x = (t % period) / period;
  return smooth(inAt, inAt + 0.14, x) - smooth(outAt, outAt + 0.14, x);
};
const backOut = (t: number) => {
  const c = 1.8;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
};

export interface ObjectProps {
  animate: boolean;
}
const timeOf = (animate: boolean, elapsed: number, still: number) => (animate ? elapsed : still);

/* ---------- the eleven vocabulary objects ---------- */

export function ToggleObject({ animate }: ObjectProps) {
  const knob = useRef<THREE.Group>(null);
  const track = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const on = pulse(timeOf(animate, clock.elapsedTime, 0.9), 2.8);
    if (knob.current) knob.current.position.x = -0.55 + on * 1.1;
    if (track.current) track.current.material = FACES[on > 0.5 ? 'yellow' : 'paper'];
  });
  return (
    <group>
      <Slab w={2.1} h={0.92} r={0.46} meshRef={track} />
      <Slab ref={knob} w={0.7} h={0.7} r={0.35} d={0.3} position={[-0.55, 0, 0.14]} />
    </group>
  );
}

export function EasingObject({ animate }: ObjectProps) {
  const dot = useRef<THREE.Group>(null);
  const curve = useMemo(
    () =>
      new THREE.CubicBezierCurve3(
        new THREE.Vector3(-0.95, -0.66, 0.1),
        new THREE.Vector3(-0.15, -0.66, 0.1),
        new THREE.Vector3(0.05, 0.66, 0.1),
        new THREE.Vector3(0.95, 0.66, 0.1)
      ),
    []
  );
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 64, 0.035, 6, false), [curve]);
  useEffect(() => () => tube.dispose(), [tube]);
  useFrame(({ clock }) => {
    const x = (timeOf(animate, clock.elapsedTime, 1.4) % 2.4) / 2.4;
    const u = smooth(0.08, 0.86, x);
    if (dot.current) dot.current.position.copy(curve.getPoint(u)).setZ(0.2);
  });
  return (
    <group>
      <Slab w={2.5} h={1.85} />
      <Slab w={0.035} h={1.4} d={0.02} face="ink" edges={false} position={[-0.95, 0, 0.09]} />
      <Slab w={1.9} h={0.035} d={0.02} face="ink" edges={false} position={[0, -0.7, 0.09]} />
      <mesh geometry={tube} material={MAT.ink} />
      <Slab ref={dot} w={0.3} h={0.3} r={0.15} d={0.2} face="yellow" />
    </group>
  );
}

export function ModalObject({ animate }: ObjectProps) {
  const dialog = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const x = (timeOf(animate, clock.elapsedTime, 2) % 3.2) / 3.2;
    const open = x < 0.12 ? backOut(x / 0.12) : x > 0.82 ? 1 - smooth(0.82, 0.96, x) : 1;
    if (dialog.current) {
      dialog.current.scale.setScalar(0.82 + 0.18 * open);
      dialog.current.position.z = 0.1 + 0.3 * open;
    }
  });
  return (
    <group>
      <Slab w={3.3} h={2.4} d={0.04} face="stone" />
      <group ref={dialog}>
        <Slab w={2.4} h={1.6} r={0.1} />
        <Slab w={1.1} h={0.14} d={0.02} face="ink" edges={false} position={[-0.5, 0.5, 0.08]} />
        <Slab w={1.9} h={0.07} d={0.02} face="gray" edges={false} position={[-0.1, 0.22, 0.08]} />
        <Slab w={1.5} h={0.07} d={0.02} face="gray" edges={false} position={[-0.3, 0.06, 0.08]} />
        <Slab w={0.74} h={0.32} r={0.16} face="yellow" position={[0.66, -0.48, 0.1]} />
        <Slab w={0.64} h={0.32} r={0.16} position={[-0.1, -0.48, 0.1]} />
      </group>
    </group>
  );
}

export function LayersObject({ animate }: ObjectProps) {
  const sheets = useRef<Array<THREE.Group | null>>([]);
  useFrame(({ clock }) => {
    const spread = 0.3 + 0.28 * (0.5 + 0.5 * Math.sin(timeOf(animate, clock.elapsedTime, 1.2) * 1.6));
    sheets.current.forEach((s, i) => s?.position.set(-0.32 + i * 0.32, -0.22 + i * 0.22, i * spread));
  });
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <group key={i} ref={(el) => void (sheets.current[i] = el)}>
          <Slab w={1.9} h={1.3} r={0.08} />
          {i === 2 && <Slab w={0.42} h={0.42} r={0.04} face="yellow" position={[0.55, 0.3, 0.1]} />}
        </group>
      ))}
    </group>
  );
}

export function DropdownObject({ animate }: ObjectProps) {
  const menu = useRef<THREE.Group>(null);
  const highlight = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = timeOf(animate, clock.elapsedTime, 1.6);
    const open = pulse(t, 3.4, 0.08, 0.78);
    if (menu.current) {
      menu.current.scale.y = Math.max(0.001, open);
      menu.current.visible = open > 0.01;
    }
    const row = Math.floor(((t % 3.4) / 3.4) * 6) % 4;
    if (highlight.current) highlight.current.position.y = -0.4 - row * 0.42;
  });
  return (
    <group>
      <Slab w={2.4} h={0.62} r={0.08} />
      <Slab w={0.9} h={0.09} d={0.02} face="ink" edges={false} position={[-0.5, 0, 0.08]} />
      <Slab w={0.28} h={0.07} d={0.02} face="ink" edges={false} position={[0.8, 0.03, 0.08]} rotation={[0, 0, -0.6]} />
      <Slab w={0.28} h={0.07} d={0.02} face="ink" edges={false} position={[0.98, 0.03, 0.08]} rotation={[0, 0, 0.6]} />
      <group ref={menu} position={[0, -0.42, 0.06]}>
        <Slab w={2.4} h={1.92} r={0.08} position={[0, -0.96, 0]} />
        <Slab ref={highlight} w={2.1} h={0.34} r={0.04} face="yellow" edges={false} position={[0, -0.4, 0.09]} />
        {[0, 1, 2, 3].map((i) => (
          <Slab key={i} w={1.2 - (i % 2) * 0.3} h={0.07} d={0.02} face="ink" edges={false} position={[-0.3 - (i % 2) * 0.15, -0.4 - i * 0.42, 0.13]} />
        ))}
      </group>
    </group>
  );
}

export function GridObject({ animate }: ObjectProps) {
  const span = useRef<THREE.Group>(null);
  const single = useRef<THREE.Group>(null);
  const pitch = 0.76;
  useFrame(({ clock }) => {
    const s = pulse(timeOf(animate, clock.elapsedTime, 0.4), 3, 0.2, 0.7);
    if (span.current) span.current.position.x = -pitch / 2 + s * pitch;
    if (single.current) single.current.position.x = pitch - s * pitch * 2;
  });
  const tiles: Array<[number, number]> = [
    [-1, 1], [0, 1], [1, 1],
    [-1, -1], [0, -1], [1, -1],
  ];
  return (
    <group>
      {tiles.map(([c, r]) => (
        <Slab key={`${c}${r}`} w={0.64} h={0.64} r={0.04} position={[c * pitch, r * pitch, 0]} />
      ))}
      <Slab ref={span} w={0.64 + pitch} h={0.64} r={0.04} face="yellow" position={[-pitch / 2, 0, 0]} />
      <Slab ref={single} w={0.64} h={0.64} r={0.04} position={[pitch, 0, 0]} />
    </group>
  );
}

export function SpringObject({ animate }: ObjectProps) {
  const cube = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const x = timeOf(animate, clock.elapsedTime, 2.5) % 2.8;
    const fall = 1.7 * Math.exp(-3.2 * x) * Math.cos(9 * x);
    if (cube.current) {
      cube.current.position.y = -0.36 + Math.max(fall, -0.12);
      cube.current.scale.y = fall < 0 ? 1 + fall * 0.9 : 1;
    }
  });
  return (
    <group>
      <Slab w={2.1} h={0.22} r={0.04} position={[0, -0.92, 0]} />
      <Slab ref={cube} w={0.82} h={0.82} d={0.82} r={0.08} face="yellow" position={[0, -0.36, 0]} />
    </group>
  );
}

export function TabsObject({ animate }: ObjectProps) {
  const indicator = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = timeOf(animate, clock.elapsedTime, 0.3);
    const step = 1.3;
    const k = Math.floor(t / step);
    const local = clamp01((t % step) / 0.5);
    const from = ((k + 2) % 3) - 1;
    const to = (k % 3) - 1;
    if (indicator.current) indicator.current.position.x = (from + (to - from) * backOut(local)) * 0.9;
  });
  return (
    <group>
      <Slab w={2.9} h={0.74} r={0.37} />
      <Slab ref={indicator} w={0.86} h={0.54} r={0.27} face="yellow" position={[0, 0, 0.1]} />
      {[-1, 0, 1].map((i) => (
        <Slab key={i} w={0.42} h={0.08} d={0.02} face="ink" edges={false} position={[i * 0.9, 0, 0.2]} />
      ))}
    </group>
  );
}

export function TransparencyObject({ animate }: ObjectProps) {
  const pane = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (pane.current) pane.current.position.x = Math.sin(timeOf(animate, clock.elapsedTime, 0.8) * 0.9) * 0.55;
  });
  return (
    <group>
      <Slab w={1.1} h={1.1} r={0.55} face="ink" position={[-0.55, 0.15, -0.3]} />
      <Slab w={0.95} h={0.95} r={0.04} face="yellow" position={[0.55, -0.15, -0.3]} />
      <Slab ref={pane} w={2.2} h={1.5} d={0.03} r={0.08} face="pane" position={[0, 0, 0.15]} />
    </group>
  );
}

const TYPE_SCALE: Array<[number, number]> = [
  [1.6, 0.34],
  [1.2, 0.2],
  [1.7, 0.1],
  [1.5, 0.1],
  [1.0, 0.1],
];
// Vertical centre of each bar: stacked from the card's top with a 0.12 gap.
const TYPE_TOPS = TYPE_SCALE.reduce<number[]>((tops, [, h], i) => {
  const prevBottom = i === 0 ? 0.62 : tops[i - 1]! - TYPE_SCALE[i - 1]![1] / 2 - 0.12;
  return [...tops, prevBottom - h / 2];
}, []);

export function TypeScaleObject({ animate }: ObjectProps) {
  const bars = useRef<Array<THREE.Group | null>>([]);
  useFrame(({ clock }) => {
    const x = (timeOf(animate, clock.elapsedTime, 2.2) % 3.6) / 3.6;
    bars.current.forEach((b, i) => {
      const s = smooth(0.05 + i * 0.07, 0.2 + i * 0.07, x) - smooth(0.86, 0.96, x);
      if (b) b.scale.x = Math.max(0.001, s);
    });
  });
  return (
    <group>
      <Slab w={2.2} h={1.85} r={0.06} />
      {TYPE_SCALE.map(([w, h], i) => (
        <group key={i} ref={(el) => void (bars.current[i] = el)} position={[-0.85, TYPE_TOPS[i]!, 0.09]}>
          <Slab w={w} h={h} d={0.02} r={0.01} face="ink" edges={false} position={[w / 2, 0, 0]} />
        </group>
      ))}
    </group>
  );
}

export function ButtonsObject({ animate }: ObjectProps) {
  const primary = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const press = pulse(timeOf(animate, clock.elapsedTime, 0), 1.9, 0.4, 0.5);
    if (primary.current) {
      primary.current.scale.setScalar(1 - 0.05 * press);
      primary.current.position.z = 0.12 - 0.1 * press;
    }
  });
  return (
    <group>
      <group ref={primary} position={[0.82, 0, 0.12]}>
        <Slab w={1.6} h={0.62} r={0.31} face="yellow" />
        <Slab w={0.72} h={0.09} d={0.02} face="ink" edges={false} position={[0, 0, 0.08]} />
      </group>
      <Slab w={1.36} h={0.62} r={0.31} position={[-0.8, 0, 0]} />
      <Slab w={0.6} h={0.09} d={0.02} face="ink" edges={false} position={[-0.8, 0, 0.08]} />
    </group>
  );
}
