"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  AddEquation,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CustomBlending,
  type Group,
  Mesh,
  MeshBasicMaterial,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PMREMGenerator,
  type PointLight,
  RepeatWrapping,
  Scene as ThreeScene,
  type ShaderMaterial,
  SRGBColorSpace,
} from "three";
import {
  buildBase,
  buildBrassRings,
  buildFrames,
  buildHouse,
  buildPanes,
  buildPlate,
  buildScenery,
  buildSnowField,
  GROUND,
} from "./geometry";
import {
  flakeFragment,
  flakeVertex,
  glassFragment,
  glassVertex,
  glowFragment,
  glowVertex,
  tableFragment,
} from "./shaders";

type Props = { active: boolean; onReady: () => void; onTooSlow: () => void };

const premultiplied = {
  transparent: true,
  depthWrite: false,
  blending: CustomBlending,
  blendEquation: AddEquation,
  blendSrc: OneFactor,
  blendDst: OneMinusSrcAlphaFactor,
} as const;

/** Repeatable pseudo-random numbers, only used to place decoration. */
function scatter(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function flakes(count: number, inside: boolean) {
  const next = scatter(inside ? 41 : 97);
  const position = new Float32Array(count * 3);
  const seed = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    position.set(
      inside
        ? [0, next() * 1.36 - 0.46, 0]
        : [(next() - 0.5) * 4.6, (next() - 0.5) * 3.8, (next() - 0.6) * 2.4],
      i * 3,
    );
    seed.set([next(), next(), next(), next()], i * 4);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("seed", new BufferAttribute(seed, 4));
  return geometry;
}

function woodTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const next = scatter(7);
  ctx.fillStyle = "#4b2814";
  ctx.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 420; i++) {
    const y = next() * 256;
    const dark = next() > 0.42;
    ctx.strokeStyle = dark ? `rgba(20,8,3,${0.08 + next() * 0.3})` : `rgba(150,88,44,${0.05 + next() * 0.16})`;
    ctx.lineWidth = 0.6 + next() * 2.4;
    const amp = 2 + next() * 5;
    const phase = next() * 6.28;
    ctx.beginPath();
    for (let x = 0; x <= 1024; x += 16) {
      ctx.lineTo(x, y + Math.sin((x / 1024) * Math.PI * 4 + phase) * amp);
    }
    ctx.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(2, 1);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** A tiny studio for reflections on brass and varnish: dark room, a few soft lights. */
function useStudio() {
  const gl = useThree((s) => s.gl);
  const texture = useMemo(() => {
    const room = new ThreeScene();
    const light = (color: string, power: number, at: [number, number, number], size: [number, number, number]) => {
      const mesh = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
      mesh.position.set(...at);
      room.add(mesh);
    };
    const walls = new Mesh(new BoxGeometry(20, 20, 20), new MeshBasicMaterial({ color: "#0b1016", side: BackSide }));
    room.add(walls);
    light("#fff0d8", 9, [-5, 5, 5], [3, 3, 0.2]);
    light("#ffb547", 7, [6, 0.5, 4], [0.6, 6, 2]);
    light("#ffb547", 3.5, [0, 8, 1], [6, 0.2, 3]);
    light("#7ea2c8", 2, [-6, 1, -6], [2, 7, 0.2]);
    light("#ffa63a", 1.6, [0, -7, 5], [9, 0.2, 5]);
    const pmrem = new PMREMGenerator(gl);
    const map = pmrem.fromScene(room, 0.035).texture;
    pmrem.dispose();
    return map;
  }, [gl]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Globe({ lite, onReady }: { lite: boolean; onReady: () => void }) {
  const model = useRef<Group>(null);
  const lampA = useRef<PointLight>(null);
  const lampB = useRef<PointLight>(null);
  const glass = useRef<ShaderMaterial>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const clock = useRef(0);
  const frames = useRef(0);
  const studio = useStudio();
  const { size, viewport } = useThree();

  const detail = lite ? 56 : 112;
  const parts = useMemo(() => {
    const geometry = {
      snow: buildSnowField(detail),
      house: buildHouse(),
      panes: buildPanes(),
      frames: buildFrames(),
      scenery: buildScenery(),
      base: buildBase(detail),
      rings: buildBrassRings(detail),
      plate: buildPlate(),
      inside: flakes(lite ? 130 : 300, true),
      outside: flakes(lite ? 46 : 120, false),
    };
    return { ...geometry, wood: woodTexture() };
  }, [detail, lite]);
  useEffect(() => () => Object.values(parts).forEach((p) => p.dispose()), [parts]);

  const uniforms = useMemo(
    () => ({
      glass: { uWarmth: { value: 1 }, uShift: { value: { x: 0, y: 0 } } },
      inside: { uTime: { value: 0 }, uScale: { value: 1 }, uInside: { value: 1 } },
      outside: { uTime: { value: 0 }, uScale: { value: 1 }, uInside: { value: 0 } },
      halo: { uColor: { value: new Color(1, 0.55, 0.18) }, uPower: { value: 0.5 } },
      windowGlow: { uColor: { value: new Color(1, 0.6, 0.2) }, uPower: { value: 0.27 } },
      table: { uPower: { value: 1 } },
    }),
    [],
  );
  const live = useRef(uniforms);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    clock.current += delta;
    const t = clock.current;
    const u = live.current;
    const ease = 1 - Math.exp(-delta * 3.2);
    const scroll = window.scrollY / window.innerHeight;
    if (model.current) {
      const r = model.current.rotation;
      const yaw = -0.3 + Math.sin(t * 0.22) * 0.1 + scroll * 1.15 + pointer.current.x * 0.22;
      r.y += (yaw - r.y) * ease;
      r.x += (pointer.current.y * 0.05 - r.x) * ease;
    }
    const shift = u.glass.uShift.value;
    shift.x += (pointer.current.x * 0.07 - shift.x) * ease;
    shift.y += (pointer.current.y * -0.05 - shift.y) * ease;

    // Candle-like flicker: slow, barely visible.
    const flicker = 1 + Math.sin(t * 2.1) * 0.025 + Math.sin(t * 5.3 + 1) * 0.02;
    if (lampA.current) lampA.current.intensity = 0.95 * flicker;
    if (lampB.current) lampB.current.intensity = 0.2 * flicker;
    u.glass.uWarmth.value = flicker;
    u.halo.uPower.value = 0.42 * flicker;
    u.table.uPower.value = flicker;
    const scale = size.height * viewport.dpr * 0.042;
    u.inside.uTime.value = u.outside.uTime.value = t + 30;
    u.inside.uScale.value = scale;
    u.outside.uScale.value = scale * 1.25;
    if (++frames.current === 3) onReady();
  });

  return (
    <>
      <ambientLight color="#9fb6d4" intensity={0.16} />
      <directionalLight color="#a9c8f0" intensity={1.7} position={[-3.5, 5, -1.6]} />
      <directionalLight color="#ffe2b8" intensity={0.28} position={[-2.5, 3, 4]} />
      <directionalLight color="#ffb35c" intensity={0.3} position={[4, 0.6, 2.5]} />

      <mesh rotation-x={-Math.PI / 2} position-y={-1.365} renderOrder={-2}>
        <planeGeometry args={[3.7, 3.7]} />
        <shaderMaterial {...premultiplied} args={[{ uniforms: uniforms.table, vertexShader: glowVertex, fragmentShader: tableFragment }]} />
      </mesh>

      <group ref={model} rotation-y={-0.3}>
        <mesh geometry={parts.snow}>
          <meshStandardMaterial color="#eef0f2" roughness={0.92} envMap={studio} envMapIntensity={0.25} />
        </mesh>
        <mesh geometry={parts.house}>
          <meshStandardMaterial vertexColors roughness={0.85} envMap={studio} envMapIntensity={0.3} />
        </mesh>
        <mesh geometry={parts.scenery}>
          <meshStandardMaterial vertexColors roughness={0.9} envMap={studio} envMapIntensity={0.3} />
        </mesh>
        <mesh geometry={parts.frames}>
          <meshStandardMaterial vertexColors roughness={0.8} />
        </mesh>
        <mesh geometry={parts.panes}>
          <meshBasicMaterial color={[0.96, 0.4, 0.05]} toneMapped={false} />
        </mesh>
        {/* Light from the windows onto the snow. */}
        <pointLight ref={lampA} color="#ff9d3c" position={[0, GROUND + 0.15, 0.56]} intensity={0.95} distance={2} decay={1.7} />
        <pointLight ref={lampB} color="#ff9d3c" position={[0.55, GROUND + 0.22, 0.02]} intensity={0.2} distance={1.1} decay={1.8} />
        <mesh position={[0, GROUND + 0.2, 0.3]} renderOrder={2}>
          <planeGeometry args={[1.15, 0.85]} />
          <shaderMaterial {...premultiplied} args={[{ uniforms: uniforms.windowGlow, vertexShader: glowVertex, fragmentShader: glowFragment }]} />
        </mesh>

        <mesh geometry={parts.base}>
          <meshPhysicalMaterial
            map={parts.wood}
            roughness={0.42}
            clearcoat={0.75}
            clearcoatRoughness={0.16}
            envMap={studio}
            envMapIntensity={0.8}
          />
        </mesh>
        <mesh geometry={parts.rings}>
          <meshStandardMaterial color="#e2a04a" metalness={1} roughness={0.24} envMap={studio} envMapIntensity={1.35} />
        </mesh>
        <mesh geometry={parts.plate} position={[0, -0.965, 0.872]} rotation-x={-0.4}>
          <meshStandardMaterial color="#c98428" metalness={1} roughness={0.36} envMap={studio} envMapIntensity={0.62} />
        </mesh>
        <points geometry={parts.inside} renderOrder={3}>
          <shaderMaterial {...premultiplied} args={[{ uniforms: uniforms.inside, vertexShader: flakeVertex, fragmentShader: flakeFragment }]} />
        </points>
      </group>

      {/* Warm air behind the house, inside the glass. */}
      <mesh position={[0, -0.12, -0.75]} renderOrder={-1}>
        <planeGeometry args={[2.5, 2.3]} />
        <shaderMaterial {...premultiplied} args={[{ uniforms: uniforms.halo, vertexShader: glowVertex, fragmentShader: glowFragment }]} />
      </mesh>
      <mesh renderOrder={4}>
        <sphereGeometry args={[1, lite ? 64 : 128, lite ? 48 : 96, 0, Math.PI * 2, 0, 2.29]} />
        <shaderMaterial ref={glass} {...premultiplied} args={[{ uniforms: uniforms.glass, vertexShader: glassVertex, fragmentShader: glassFragment }]} />
      </mesh>
      <points geometry={parts.outside} renderOrder={5}>
        <shaderMaterial {...premultiplied} args={[{ uniforms: uniforms.outside, vertexShader: flakeVertex, fragmentShader: flakeFragment }]} />
      </points>
    </>
  );
}

/** Watches real frame times. Lowers the pixel ratio first, then goes back to the still image. */
function Governor({ onTooSlow }: { onTooSlow: () => void }) {
  const setDpr = useThree((s) => s.setDpr);
  const state = useRef({ skip: 20, frames: 0, time: 0, level: 0 });
  useFrame((_, delta) => {
    const s = state.current;
    if (delta > 0.4) return; // just came back from a pause
    if (s.skip-- > 0) return;
    s.frames++;
    s.time += delta;
    if (s.time < 1.2) return;
    const average = s.time / s.frames;
    s.frames = s.time = 0;
    if (average < 1 / 38) return;
    s.level++;
    if (s.level === 1) setDpr(1);
    else if (s.level === 2) setDpr(0.75);
    else if (average > 1 / 20) onTooSlow();
    s.skip = 10;
  });
  return null;
}

export default function GlobeCanvas({ active, onReady, onTooSlow }: Props) {
  const lite = useMemo(() => {
    const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
    return window.innerWidth < 1024 || memory <= 4 || navigator.hardwareConcurrency <= 4;
  }, []);
  return (
    <Canvas
      dpr={[1, lite ? 1.5 : 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 26, position: [0, 0.62, 8], near: 1, far: 20 }}
      onCreated={({ camera }) => camera.lookAt(0, -0.17, 0)}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      <Globe lite={lite} onReady={onReady} />
      <Governor onTooSlow={onTooSlow} />
    </Canvas>
  );
}
