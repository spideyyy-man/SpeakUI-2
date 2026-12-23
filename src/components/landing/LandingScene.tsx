import { Component, useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ButtonsObject,
  DropdownObject,
  EasingObject,
  GridObject,
  LayersObject,
  ModalObject,
  PALETTE,
  SpringObject,
  TabsObject,
  ToggleObject,
  TransparencyObject,
  TypeScaleObject,
  disposeSlabCache,
  smooth,
  type ObjectProps,
} from './uiObjects';

export interface SceneConcept {
  title: string;
  domainName: string;
}
export interface SceneDomain {
  slug: string;
  name: string;
  count: number;
}

/** Each object stands for a real concept; its label is that concept's title from the API. */
const ROSTER: Array<{ slug: string; Comp: (p: ObjectProps) => ReactNode; top: number; left: number }> = [
  { slug: 'toggle-checkbox-radio', Comp: ToggleObject, top: 0.46, left: -1.05 },
  { slug: 'easing-curves', Comp: EasingObject, top: 0.93, left: -1.25 },
  { slug: 'modal-dialog', Comp: ModalObject, top: 1.2, left: -1.65 },
  { slug: 'layering-elevation-depth', Comp: LayersObject, top: 1.15, left: -1.3 },
  { slug: 'dropdown-menu', Comp: DropdownObject, top: 0.31, left: -1.2 },
  { slug: 'css-grid-systems', Comp: GridObject, top: 1.1, left: -1.1 },
  { slug: 'spring-physics', Comp: SpringObject, top: 0.6, left: -1.05 },
  { slug: 'tabs-segmented-control', Comp: TabsObject, top: 0.37, left: -1.45 },
  { slug: 'opacity-transparency', Comp: TransparencyObject, top: 0.75, left: -1.1 },
  { slug: 'typography-scale-hierarchy', Comp: TypeScaleObject, top: 0.93, left: -1.1 },
  { slug: 'interactive-button', Comp: ButtonsObject, top: 0.31, left: -1.48 },
];
const ROSTER_Y = [0.3, -0.35, 0.45, -0.25, 0.35, -0.45, 0.4, -0.3, 0.2, -0.4, 0.3];
const OBJECT_GAP = 6;
const CAM_START = 10;
const CAM_END = 1.5 - (ROSTER.length - 1) * OBJECT_GAP + 6.5; // stops with the last object 6.5 units ahead
const FORMATION_Z = CAM_END - 12;
// Section tops in viewport heights: hero, naming ride, families, one-a-day, finale. Measured at runtime.
const DEFAULT_STARTS = [0, 1, 3.6, 5.1, 6.6];

interface Layout {
  narrow: boolean;
  fov: number;
  side: number;
  heroRight: number;
  heroLeft: number;
  heroY: number;
  rideY: number;
  objectScale: number;
  cx: number;
  cy: number;
}

function layoutFor(aspect: number): Layout {
  return aspect < 0.85
    ? { narrow: true, fov: 52, side: 1.2, heroRight: -0.55, heroLeft: 0.55, heroY: -2.8, rideY: -0.9, objectScale: 0.68, cx: 0, cy: -2.1 }
    : { narrow: false, fov: 40, side: 2.5, heroRight: 0.8, heroLeft: 3.2, heroY: -0.1, rideY: 0, objectScale: 1, cx: 2.3, cy: -0.1 };
}

// The formations are composed for this many tokens; a bigger catalogue shares them out by family size.
const TOKENS = 48;
function tokensPerDomain(counts: number[]): number[] {
  const total = counts.reduce((a, b) => a + b, 0);
  if (total <= TOKENS) return counts;
  let seen = 0;
  let used = 0;
  return counts.map((count) => {
    seen += count;
    const upTo = Math.round((seen / total) * TOKENS);
    const share = upTo - used;
    used = upTo;
    return share;
  });
}

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const backOut = (t: number) => {
  const u = t - 1;
  return 1 + 2.4 * u * u * u + 1.4 * u * u;
};

interface Formations {
  n: number;
  hidden: Float32Array;
  families: Float32Array;
  familiesScale: Float32Array;
  day: Float32Array;
  dayScale: Float32Array;
  markOffset: Float32Array;
  markScale: Float32Array;
  markCenter: THREE.Vector3;
  markTop: number; // world y of the mark's top edge
  card: THREE.Vector3;
  cardScale: THREE.Vector3;
  role: Uint8Array; // 0 frame, 1 bracket, 2 the yellow square
  domainAnchors: Array<[number, number, number]>;
  today: number;
}

function buildFormations(L: Layout, counts: number[], todayDomain: number): Formations {
  const n = counts.reduce((a, b) => a + b, 0);
  const f: Formations = {
    n,
    hidden: new Float32Array(n * 3),
    families: new Float32Array(n * 3),
    familiesScale: new Float32Array(n * 3),
    day: new Float32Array(n * 3),
    dayScale: new Float32Array(n * 3),
    markOffset: new Float32Array(n * 3),
    markScale: new Float32Array(n * 3),
    markCenter: new THREE.Vector3(L.cx, L.cy + (L.narrow ? 0.4 : 0.15), FORMATION_Z),
    markTop: 0,
    card: new THREE.Vector3(),
    cardScale: new THREE.Vector3(),
    role: new Uint8Array(n),
    domainAnchors: [],
    today: 0,
  };
  const set = (a: Float32Array, k: number, x: number, y: number, z: number) => {
    a[k * 3] = x;
    a[k * 3 + 1] = y;
    a[k * 3 + 2] = z;
  };

  // Four families: one column per domain, squeezed when one family towers over the rest.
  const squeeze = Math.min(1, 14 / Math.max(1, ...counts));
  const colGap = L.narrow ? 1.3 : 1.95;
  const tokenW = L.narrow ? 0.9 : 1.55;
  const thick = (L.narrow ? 0.13 : 0.17) * squeeze;
  const pitch = (L.narrow ? 0.18 : 0.24) * squeeze;
  const baseY = L.cy - (L.narrow ? 1.2 : 1.7);
  let k = 0;
  counts.forEach((count, c) => {
    const x = L.cx + (c - (counts.length - 1) / 2) * colGap;
    f.domainAnchors.push([x, baseY - 0.32, FORMATION_Z]);
    if (c === todayDomain) f.today = k;
    for (let r = 0; r < count; r++, k++) {
      set(f.families, k, x, baseY + thick / 2 + r * pitch, FORMATION_Z);
      set(f.familiesScale, k, tokenW, thick, L.narrow ? 0.6 : 0.9);
      set(f.hidden, k, L.cx + (hash(k) - 0.5) * 12, L.cy + (hash(k + 99) - 0.5) * 6, FORMATION_Z - 25 - hash(k + 7) * 25);
    }
  });

  // One a day: the whole vocabulary as a meter, today's word lifted into a card.
  const perRow = L.narrow ? 12 : n;
  const spacing = L.narrow ? 0.36 : 0.19;
  const rows = Math.ceil(n / perRow);
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const rowY = L.cy - (L.narrow ? 0.7 : 1.55) - (row - (rows - 1) / 2) * 0.75;
    set(f.day, i, L.cx + (col - (Math.min(perRow, n) - 1) / 2) * spacing, rowY, FORMATION_Z);
    set(f.dayScale, i, L.narrow ? 0.24 : 0.12, L.narrow ? 0.56 : 0.95, 0.22);
  }
  f.card.set(L.cx, L.cy + (L.narrow ? 1.75 : 0.8), FORMATION_Z + 0.5);
  f.cardScale.set(L.narrow ? 3.4 : 3.8, L.narrow ? 1.9 : 2.1, 0.25);

  // Finale: the SpeakUI mark, a square frame with a bracket inside and the displaced yellow square.
  const S = L.narrow ? 3 : 4.4;
  const h = S / 2;
  f.markTop = f.markCenter.y + h + S * 0.039;
  const marks: Array<[number, number, number, number]> = []; // x, y, size, role
  for (let i = 0; i < 32; i++) {
    const p = (i / 32) * 4;
    const side = Math.floor(p);
    const t = p - side;
    const pts: Array<[number, number]> = [
      [-h + t * S, -h],
      [h, -h + t * S],
      [h - t * S, h],
      [-h, h - t * S],
    ];
    const [x, y] = pts[side]!;
    marks.push([x, y, S * 0.078, 0]);
  }
  for (let i = 0; i < 7; i++) marks.push([-0.32 * S, -0.28 * S + (i / 6) * 0.56 * S, S * 0.07, 1]);
  for (let i = 0; i < 4; i++) {
    const x = -0.32 * S + ((i + 1) / 4) * 0.46 * S;
    marks.push([x, 0.28 * S, S * 0.07, 1], [x, -0.28 * S, S * 0.07, 1]);
  }
  let m = 0;
  for (let i = 0; i < n; i++) {
    if (i === f.today) {
      set(f.markOffset, i, 0.31 * S, 0.31 * S, 0.35);
      set(f.markScale, i, 0.42 * S, 0.42 * S, 0.12 * S);
      f.role[i] = 2;
      continue;
    }
    const [x, y, size, role] = marks[m % marks.length]!;
    m++;
    set(f.markOffset, i, x, y, 0);
    set(f.markScale, i, size, size, size);
    f.role[i] = role;
  }
  return f;
}

const COLORS = {
  paper: new THREE.Color(PALETTE.paper),
  yellow: new THREE.Color(PALETTE.yellow),
  ink: new THREE.Color(PALETTE.ink),
  gray: new THREE.Color(PALETTE.gray),
};

interface WorldProps {
  sections: RefObject<Array<HTMLElement | null>>;
  concepts: Record<string, SceneConcept>;
  domains: SceneDomain[];
  todaySlugDomain: number;
  animate: boolean;
  labels: RefObject<{ objects: Array<HTMLElement | null>; domains: Array<HTMLElement | null>; today: HTMLElement | null }>;
  namedCounter?: RefObject<HTMLElement | null>;
  themeTarget?: RefObject<HTMLElement | null>;
}

function World({ sections, domains, todaySlugDomain, animate, labels, namedCounter, themeTarget }: WorldProps) {
  const { camera, scene, size, gl, invalidate } = useThree();
  const L = useMemo(() => layoutFor(size.width / Math.max(1, size.height)), [size.width, size.height]);
  const counts = useMemo(() => (domains.length === 4 ? tokensPerDomain(domains.map((d) => d.count)) : [14, 12, 11, 11]), [domains]);
  const F = useMemo(() => buildFormations(L, counts, todaySlugDomain), [L, counts, todaySlugDomain]);
  // Screen height of the stage's top edge (NDC, before any drop): the hero objects not lost in the fog, and the finale mark.
  const tops = useMemo(() => {
    const tan = Math.tan((L.fov * Math.PI) / 360);
    let hero = -1;
    ROSTER.forEach((item, i) => {
      const d = CAM_START - (1.5 - i * OBJECT_GAP);
      if (d < 40) hero = Math.max(hero, ((ROSTER_Y[i]! + item.top) * L.objectScale + L.heroY) / (d * tan));
    });
    return { tan, hero, mark: F.markTop / ((CAM_END - FORMATION_Z) * tan) };
  }, [L, F]);
  // Text the stage must stay below on phones: [hero copy, finale copy], marked with data-stage-clear.
  const clear = useRef<Element[][]>([[], []]);

  const objects = useRef<Array<THREE.Group | null>>([]);
  const yellowWipe = useRef<THREE.Mesh>(null);
  const inkWipe = useRef<THREE.Mesh>(null);
  const tokens = useRef<THREE.InstancedMesh>(null);
  const starts = useRef<number[]>(DEFAULT_STARTS);
  const st = useRef({ y: 0, px: 0, py: 0, tx: 0, ty: 0, named: -1 });

  const tokenMaterials = useMemo(() => {
    const side = new THREE.MeshBasicMaterial({ color: '#C9C9C3' });
    const front = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    return [side, side, side, side, front, side];
  }, []);
  const ground = useMemo(() => new THREE.Color(PALETTE.paper), []);
  // The stage changes colour with a panel that rises behind the tokens; a straight colour fade would pass through olive.
  const wipeMaterials = useMemo(
    () => ({
      yellow: new THREE.MeshBasicMaterial({ color: PALETTE.yellow, fog: false }),
      ink: new THREE.MeshBasicMaterial({ color: PALETTE.ink, fog: false }),
    }),
    []
  );

  useEffect(() => {
    scene.background = ground;
    scene.fog = new THREE.Fog(ground, 13, 44);
    return () => {
      scene.background = null;
      scene.fog = null;
      tokenMaterials[0]!.dispose();
      tokenMaterials[4]!.dispose();
      wipeMaterials.yellow.dispose();
      wipeMaterials.ink.dispose();
      disposeSlabCache();
    };
  }, [scene, ground, tokenMaterials, wipeMaterials]);

  useEffect(() => {
    (camera as THREE.PerspectiveCamera).fov = L.fov;
    camera.updateProjectionMatrix();
  }, [camera, L.fov]);

  // Section positions drive the timeline; re-measured whenever the page reflows.
  useEffect(() => {
    const measure = () => {
      const vh = window.innerHeight;
      starts.current = DEFAULT_STARTS.map((d, i) => {
        const el = sections.current?.[i];
        return el ? (el.getBoundingClientRect().top + window.scrollY) / vh : d;
      });
      clear.current = [0, 4].map((i) => [...(sections.current?.[i]?.querySelectorAll('[data-stage-clear]') ?? [])]);
      invalidate(); // the still version renders on demand, so redraw after reflows such as font loading
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    const onMove = (e: PointerEvent) => {
      st.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      st.current.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, [sections, invalidate]);

  const v = useMemo(
    () => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), p: new THREE.Vector3(), s: new THREE.Vector3(), proj: new THREE.Vector3(), euler: new THREE.Euler(), dummy: new THREE.Object3D(), color: new THREE.Color() }),
    []
  );

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.1);
    const s = st.current;
    const target = animate ? window.scrollY / window.innerHeight : 0;
    s.y += (target - s.y) * (1 - Math.exp(-dt * 6));
    s.px += (s.tx - s.px) * (1 - Math.exp(-dt * 3));
    s.py += (s.ty - s.py) * (1 - Math.exp(-dt * 3));
    const y = s.y;
    const [, , S2, S3, S4] = starts.current as [number, number, number, number, number];
    const t = state.clock.elapsedTime;
    const { width: w, height: h } = state.size;

    // Timeline
    const heroK = smooth(0, 0.95, y);
    const dolly = clamp01((y - 0.08) / (S2 - 0.55 - 0.08));
    const exit = smooth(S2 - 0.8, S2 - 0.3, y);
    const wFam = clamp01((y - (S2 - 0.6)) / 0.85);
    const wDay = clamp01((y - (S3 - 0.8)) / 0.75);
    const lift = clamp01((y - (S3 - 0.05)) / 0.45);
    // Phones stack the finale text over the stage, so the stage turns ink and the tokens sink into the dark before the
    // text scrolls through; the mark then forms below the text (see `drop`).
    const early = L.narrow ? 0.4 : 0;
    const away = L.narrow ? smooth(S4 - 1.25, S4 - 0.85, y) : 0;
    const wFin = L.narrow ? clamp01((y - (S4 - 0.85)) / 0.75) : clamp01((y - (S4 - 0.7)) / 0.9);
    const toYellow = smooth(S3 - 0.85, S3 - 0.35, y);
    const toInk = smooth(S4 - 0.85 - early, S4 - 0.35 - early, y);

    // Camera: travels through the corridor, leaning toward the pointer
    const camZ = CAM_START + (CAM_END - CAM_START) * dolly;
    camera.position.set(s.px * 0.45, s.py * 0.25, camZ);
    camera.lookAt(s.px * 0.2, s.py * 0.1, camZ - 10);

    // Phones stack text above the stage at any screen height, so the picture drops (in px) until the stage's top edge
    // clears the text: the hero copy at the start, the finale copy as it scrolls in.
    let drop = 0;
    if (L.narrow) {
      const canvasTop = gl.domElement.getBoundingClientRect().top;
      const below = (els: Element[], ndcTop: number) =>
        els.length ? Math.max(0, Math.max(...els.map((e) => e.getBoundingClientRect().bottom)) - canvasTop + 16 - (h / 2) * (1 - ndcTop)) : 0;
      if (heroK < 1) drop += below(clear.current[0]!, tops.hero) * (1 - heroK);
      if (away > 0) drop += below(clear.current[1]!, tops.mark) * away;
    }
    const cam = camera as THREE.PerspectiveCamera;
    if (drop > 0.5) cam.setViewOffset(w, h, 0, -drop, w, h);
    else if (cam.view?.enabled) cam.clearViewOffset();
    // The colour panels stay put on screen: the text colour switch below assumes where they are.
    const wipeY = s.py * 0.25 + (drop / (h / 2)) * (camZ - (FORMATION_Z - 8)) * tops.tan;

    const eYellow = easeInOut(toYellow);
    const eInk = easeInOut(toInk);
    (scene.fog as THREE.Fog).color.copy(eInk > 0.5 ? COLORS.ink : eYellow > 0.5 ? COLORS.yellow : COLORS.paper);
    if (yellowWipe.current) {
      yellowWipe.current.visible = eYellow > 0.001; // from the ride's far end the panel would show as a band
      yellowWipe.current.position.y = wipeY - 42 * (1 - eYellow);
    }
    if (inkWipe.current) {
      inkWipe.current.visible = eInk > 0.001;
      inkWipe.current.position.y = wipeY - 42 * (1 - eInk);
    }
    const onInk = eInk > 0.4; // the panel already covers the lower 80% of the view here
    const inkCover = smooth(0.45, 0.8, eInk); // tokens turn light only once the ink panel is behind them
    if (themeTarget?.current && themeTarget.current.dataset.ground !== (onInk ? 'ink' : 'light')) {
      themeTarget.current.dataset.ground = onInk ? 'ink' : 'light';
    }

    // The named objects
    let named = 0;
    const gate = smooth(0.06, 0.16, y);
    ROSTER.forEach((item, i) => {
      const g = objects.current[i];
      if (!g) return;
      const side = i % 2 === 0 ? 1 : -1;
      const z = 1.5 - i * OBJECT_GAP;
      const bob = animate ? Math.sin(t * 0.6 + i * 1.7) * 0.07 : 0;
      const pass = smooth(6.5, 1.2, camZ - z); // 0 far away, 1 alongside the camera
      const x = side * L.side + (side > 0 ? L.heroRight : L.heroLeft) * (1 - heroK) + side * pass * (L.narrow ? 2.2 : 4);
      const yy =
        ROSTER_Y[i]! * L.objectScale + L.heroY * (1 - heroK) + L.rideY * heroK + bob + Math.sign(ROSTER_Y[i]!) * pass * 1.4;
      const scale = L.objectScale * (1 - exit);
      g.position.set(x, yy, z);
      g.rotation.set(0.06 * Math.sin(t * 0.4 + i), (1 - heroK) * -0.32 + heroK * -side * 0.42, 0);
      g.scale.setScalar(Math.max(scale, 0.0001));
      g.visible = scale > 0.001;

      const dz = camZ - z;
      if (dz < 11 && gate > 0.5) named++;
      const el = labels.current?.objects[i];
      if (!el) return;
      const o = gate * smooth(4.6, 6.4, dz) * (1 - smooth(10.5, 14, dz)) * (1 - exit);
      placeLabel(el, x + item.left * scale, yy + item.top * scale + 0.22, z, o);
    });
    if (namedCounter?.current && named !== s.named) {
      s.named = named;
      namedCounter.current.textContent = `${named} of ${ROSTER.length} named`;
    }

    // The tokens
    const mesh = tokens.current;
    if (mesh) {
      const ay = s.px * 0.35 + (animate ? Math.sin(t * 0.35) * 0.12 : 0);
      const ax = -s.py * 0.2;
      v.euler.set(ax, ay, 0);
      for (let k = 0; k < F.n; k++) {
        const stg = hash(k + 3) * 0.4;
        const eF = easeInOut(clamp01((wFam - stg) / 0.6));
        const eD = easeInOut(clamp01((wDay - stg) / 0.6));
        const eM = easeInOut(clamp01((wFin - stg) / 0.6));
        const i3 = k * 3;
        v.p.set(F.hidden[i3]!, F.hidden[i3 + 1]!, F.hidden[i3 + 2]!);
        v.s.set(0.001, 0.001, 0.001);
        v.p.lerp(v.a.set(F.families[i3]!, F.families[i3 + 1]!, F.families[i3 + 2]!), eF);
        v.s.lerp(v.b.set(F.familiesScale[i3]!, F.familiesScale[i3 + 1]!, F.familiesScale[i3 + 2]!), eF);
        v.a.set(F.day[i3]!, F.day[i3 + 1]!, F.day[i3 + 2]!);
        v.b.set(F.dayScale[i3]!, F.dayScale[i3 + 1]!, F.dayScale[i3 + 2]!);
        if (k === F.today) {
          const le = backOut(lift);
          v.a.lerp(F.card, le);
          v.b.lerp(F.cardScale, clamp01(le));
        }
        v.p.lerp(v.a, eD);
        v.s.lerp(v.b, eD);
        if (away > 0) {
          const eA = easeInOut(clamp01((away - stg) / 0.6));
          v.p.lerp(v.a.set(F.hidden[i3]!, F.hidden[i3 + 1]!, F.hidden[i3 + 2]!), eA);
          v.s.lerp(v.b.set(0.001, 0.001, 0.001), eA);
        }
        v.a.set(F.markOffset[i3]!, F.markOffset[i3 + 1]!, F.markOffset[i3 + 2]!).applyEuler(v.euler).add(F.markCenter);
        v.p.lerp(v.a, eM);
        v.s.lerp(v.b.set(F.markScale[i3]!, F.markScale[i3 + 1]!, F.markScale[i3 + 2]!), eM);

        const tumble = Math.sin(Math.PI * eF) * 1.1 + Math.sin(Math.PI * eD) * 0.8 + Math.sin(Math.PI * eM) * 1.3;
        v.dummy.position.copy(v.p);
        v.dummy.rotation.set(tumble * (k % 2 ? 1 : -1) + ax * eM, tumble * 0.4 + ay * eM, 0);
        v.dummy.scale.copy(v.s);
        v.dummy.updateMatrix();
        mesh.setMatrixAt(k, v.dummy.matrix);

        // Ink tokens on paper and yellow, paper tokens on ink; the yellow square stays yellow except on the yellow ground.
        if (F.role[k] === 2) v.color.copy(COLORS.yellow).lerp(COLORS.paper, eYellow * (1 - inkCover));
        else v.color.copy(COLORS.ink).lerp(F.role[k] === 0 ? COLORS.gray : COLORS.paper, inkCover);
        mesh.setColorAt(k, v.color);
      }
      mesh.count = F.n;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    const famO = smooth(0.75, 1, wFam) * (1 - smooth(0, 0.3, wDay));
    F.domainAnchors.forEach(([x, ay2, z], c) => {
      const el = labels.current?.domains[c];
      if (el) placeLabel(el, x, ay2, z, famO);
    });
    const todayEl = labels.current?.today;
    if (todayEl) placeLabel(todayEl, F.card.x, F.card.y, F.card.z + 0.2, smooth(0.7, 1, lift) * (1 - smooth(0, 0.25, wFin)) * (1 - away));

    function placeLabel(el: HTMLElement, x: number, ly: number, z: number, opacity: number) {
      if (opacity < 0.01) {
        if (el.style.opacity !== '0') el.style.opacity = '0';
        return;
      }
      v.proj.set(x, ly, z).project(camera);
      if (v.proj.z > 1) {
        el.style.opacity = '0';
        return;
      }
      el.style.transform = `translate3d(${((v.proj.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-v.proj.y * 0.5 + 0.5) * h).toFixed(1)}px, 0)`;
      el.style.opacity = opacity.toFixed(3);
    }
  });

  return (
    <>
      {ROSTER.map(({ slug, Comp }, i) => (
        <group key={slug} ref={(el) => void (objects.current[i] = el)}>
          <Comp animate={animate} />
        </group>
      ))}
      <mesh ref={yellowWipe} position={[0, -42, FORMATION_Z - 8]} material={wipeMaterials.yellow}>
        <planeGeometry args={[120, 60]} />
      </mesh>
      <mesh ref={inkWipe} position={[0, -42, FORMATION_Z - 7.9]} material={wipeMaterials.ink}>
        <planeGeometry args={[120, 60]} />
      </mesh>
      <instancedMesh ref={tokens} args={[undefined, undefined, TOKENS]} material={tokenMaterials} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
    </>
  );
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(error: unknown) {
    console.warn('Landing 3D scene failed; showing the flat page instead.', error);
    this.props.onError();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

export interface LandingSceneProps {
  sections: RefObject<Array<HTMLElement | null>>;
  concepts: Record<string, SceneConcept>;
  domains: SceneDomain[];
  todaySlug: string | null;
  todayDomainSlug: string | null;
  animate: boolean;
  namedCounter?: RefObject<HTMLElement | null>;
  themeTarget?: RefObject<HTMLElement | null>;
  onReady: () => void;
  onFail: () => void;
}

export default function LandingScene({ sections, concepts, domains, todaySlug, todayDomainSlug, animate, namedCounter, themeTarget, onReady, onFail }: LandingSceneProps) {
  const labels = useRef<{ objects: Array<HTMLElement | null>; domains: Array<HTMLElement | null>; today: HTMLElement | null }>({
    objects: [],
    domains: [],
    today: null,
  });
  const todayDomainIndex = Math.max(0, domains.findIndex((d) => d.slug === todayDomainSlug));
  const todayTitle = todaySlug ? concepts[todaySlug]?.title : undefined;
  const labelBase = 'absolute left-0 top-0 opacity-0 will-change-transform';

  return (
    <SceneBoundary onError={onFail}>
      <Canvas
        dpr={[1, 1.5]}
        flat
        frameloop={animate ? 'always' : 'demand'}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        camera={{ fov: 40, near: 0.1, far: 120, position: [0, 0, CAM_START] }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            onFail();
          });
          onReady();
        }}
        fallback={null}
      >
        <World
          sections={sections}
          concepts={concepts}
          domains={domains}
          todaySlugDomain={todayDomainIndex}
          animate={animate}
          labels={labels}
          namedCounter={namedCounter}
          themeTarget={themeTarget}
        />
      </Canvas>

      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {ROSTER.map(({ slug }, i) => {
          const concept = concepts[slug];
          if (!concept) return null;
          return (
            <div key={slug} ref={(el) => void (labels.current.objects[i] = el)} className={labelBase}>
              <div className="-translate-y-full pb-1.5">
                <span className="block w-max max-w-[16rem] bg-[#F5E642] text-[#101010] border border-[#101010] px-2 py-1 font-display font-semibold text-[13px] sm:text-[15px] leading-tight">
                  {concept.title}
                </span>
                <span className="block mt-1 text-[11px] sm:text-xs text-[#333333]">{concept.domainName}</span>
              </div>
            </div>
          );
        })}
        {domains.map((d, c) => (
          <div key={d.slug} ref={(el) => void (labels.current.domains[c] = el)} className={labelBase}>
            <div className="-translate-x-1/2 text-center w-max max-w-[5.25rem] sm:max-w-[11rem]">
              <span className="block font-display font-semibold text-[13px] sm:text-base leading-tight text-[#101010]">{d.name}</span>
              <span className="block mt-0.5 text-[11px] sm:text-xs text-[#333333] tabular-nums">{d.count} concepts</span>
            </div>
          </div>
        ))}
        {todayTitle && (
          <div ref={(el) => void (labels.current.today = el)} className={labelBase}>
            <div className="-translate-x-1/2 -translate-y-1/2 text-center w-[14rem] sm:w-[19rem]">
              <span className="block text-xs text-[#333333]">Today’s word, for example</span>
              <span className="block mt-1 font-display font-bold text-2xl sm:text-[2rem] leading-[1.05] tracking-[-0.02em] text-[#101010]">
                {todayTitle}
              </span>
            </div>
          </div>
        )}
      </div>
    </SceneBoundary>
  );
}
