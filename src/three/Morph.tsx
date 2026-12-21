// One cloud of points behind the home page. Sections carry data-shape; the cloud becomes whichever is on screen.
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { COUNT, king, mountains, network, openBook, orderBook, portrait, seaLink, type Palette, type RGB, type Shape } from "../lib/shapes";
import { useStage } from "./stage";

const rgb = (hex: string): RGB => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace).toArray() as RGB;

const vertex = /* glsl */ `
  attribute vec3 aTo; attribute vec3 aColor; attribute vec3 aColorTo; attribute vec3 aRand;
  uniform float uMix, uTime, uSize, uIdle, uBurst; uniform vec2 uPointer;
  varying vec3 vColor;
  void main() {
    // each point leaves at its own moment, and drifts out on the way over
    float t = smoothstep(aRand.x * 0.45, aRand.x * 0.45 + 0.55, uMix);
    vec3 p = mix(position, aTo, t);
    vec3 dir = aRand - 0.5;
    p += dir * sin(t * 3.14159) * 2.6 + dir * uBurst * 5.0;
    p += sin(uTime * (0.6 + aRand.y) + aRand.z * 6.28) * 0.014 * uIdle;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec2 away = mv.xy - uPointer;
    float d = length(away);
    mv.xy += away / max(d, 0.001) * smoothstep(0.75, 0.0, d) * 0.32;
    mv.z += smoothstep(0.75, 0.0, d) * 0.5;
    vColor = mix(aColor, aColorTo, t);
    gl_PointSize = uSize * (0.75 + aRand.z * 0.5) / -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;
const fragment = /* glsl */ `
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.3, d));
  }`;

/** Where the reader is, as a fractional section index: holds on each shape, morphs between them. */
function progress(sections: HTMLElement[]) {
  const line = innerHeight / 2;
  const centre = (el: HTMLElement) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
  let i = 0;
  while (i < sections.length - 1 && centre(sections[i + 1]) <= line) i++;
  if (i === sections.length - 1) return i;
  const a = centre(sections[i]), b = centre(sections[i + 1]);
  return i + THREE.MathUtils.smoothstep((line - a) / (b - a), 0.22, 0.78);
}

function Cloud({ shapes, reduced }: { shapes: Shape[]; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { viewport, size, gl } = useThree();
  const sections = useRef<HTMLElement[]>([]);
  const state = useRef({ at: 0, from: -1, burst: reduced ? 0 : 1, px: 99, py: 99, sway: 0 });

  const [geometry, material] = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const attr = (name: string, data: Float32Array) => g.setAttribute(name, new THREE.BufferAttribute(data, 3));
    ["position", "aTo", "aColor", "aColorTo"].forEach((n) => attr(n, new Float32Array(COUNT * 3)));
    attr("aRand", Float32Array.from({ length: COUNT * 3 }, Math.random));
    const m = new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, transparent: true,
      uniforms: { uMix: { value: 0 }, uTime: { value: 0 }, uSize: { value: 1 }, uIdle: { value: 1 }, uBurst: { value: 0 }, uPointer: { value: new THREE.Vector2(99, 99) } },
    });
    return [g, m];
  }, []);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  useEffect(() => { state.current.from = -1; }, [shapes]); // theme change: reload colours

  useEffect(() => {
    sections.current = [...document.querySelectorAll<HTMLElement>("[data-shape]")];
    const s = state.current;
    s.at = progress(sections.current);
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { s.px = e.clientX; s.py = e.clientY; } };
    const burst = (e: MouseEvent) => { if (!reduced && !(e.target as Element).closest("a, button, input, p, h1, h2, h3, li")) s.burst = 1; };
    addEventListener("pointermove", move);
    addEventListener("click", burst);
    return () => { removeEventListener("pointermove", move); removeEventListener("click", burst); };
  }, [reduced]);

  useFrame((clock, rawDelta) => {
    const s = state.current, u = material.uniforms, delta = Math.min(rawDelta, 0.05);
    const target = progress(sections.current);
    s.at = reduced ? Math.round(target) : THREE.MathUtils.damp(s.at, target, 5, delta);
    const from = Math.min(Math.floor(s.at), shapes.length - 2);
    if (from !== s.from) {
      s.from = from;
      const put = (name: string, data: Float32Array) => { const a = geometry.getAttribute(name) as THREE.BufferAttribute; a.copyArray(data); a.needsUpdate = true; };
      put("position", shapes[from].pos); put("aColor", shapes[from].col);
      put("aTo", shapes[from + 1].pos); put("aColorTo", shapes[from + 1].col);
    }
    u.uMix.value = s.at - from;
    s.burst = THREE.MathUtils.damp(s.burst, 0, 2.6, delta);
    u.uBurst.value = s.burst;
    u.uIdle.value = reduced ? 0 : 1;
    if (!reduced) u.uTime.value += delta;

    const narrow = size.width < 820;
    const scale = narrow ? Math.min(viewport.width / 6, viewport.height * 0.38 / 5) : Math.min(viewport.height / 6.6, (viewport.width * 0.5) / 6);
    const x = narrow ? 0 : viewport.width * 0.235, y = narrow ? viewport.height * 0.18 : -viewport.height * 0.02;
    u.uSize.value = scale * 36 * gl.getPixelRatio() * (size.height / 860) * (narrow ? 1.25 : 1);
    const px = (s.px / size.width - 0.5) * viewport.width, py = (0.5 - s.py / size.height) * viewport.height;
    (u.uPointer.value as THREE.Vector2).lerp(new THREE.Vector2(px, py), 0.18);

    // the portrait faces you; everything else sways enough to read as 3D
    const depth = Math.min(1, s.at);
    s.sway = reduced ? 0.35 : Math.sin(u.uTime.value * 0.28) * 0.5;
    const lean = s.px > size.width ? 0 : (s.px / size.width - 0.5) * 0.22;
    group.current!.position.set(x, y, 0);
    group.current!.scale.setScalar(scale);
    group.current!.rotation.set(depth * 0.12, s.sway * depth + lean, 0);
  });

  return <group ref={group}><points geometry={geometry} material={material} frustumCulled={false} /></group>;
}

function usePhoto() {
  const [photo, setPhoto] = useState<ImageData | null>(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0);
      setPhoto(ctx.getImageData(0, 0, c.width, c.height));
    };
    img.src = "/images/portrait-points.png";
  }, []);
  return photo;
}

export default function Morph() {
  const { ref, reduced, colors, ok } = useStage();
  const photo = usePhoto();
  const shapes = useMemo(() => {
    if (!photo) return null;
    const p: Palette = { accent: rgb(colors.ask), cool: rgb(colors.bid), text: rgb(colors.ink) };
    return [portrait(photo, p.text[0] > 0.5), network(p), orderBook(p), openBook(p), mountains(p), king(p), seaLink(p)];
  }, [photo, colors]);

  return (
    <div ref={ref} className="morph" aria-hidden="true">
      {ok && shapes && (
        <Canvas flat linear dpr={[1, 2]} camera={{ fov: 35, position: [0, 0, 12] }} style={{ pointerEvents: "none" }}>
          <Cloud shapes={shapes} reduced={reduced} />
        </Canvas>
      )}
    </div>
  );
}
