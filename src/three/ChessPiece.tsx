// A procedural chess king: lathed profile plus a cross. Drag (or arrow keys) to spin.
import { useRef, type RefObject } from "react";
import { Canvas, invalidate, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { NoWebGL, useDrag, useStage } from "./stage";

// [radius, height] from the base up
const PROFILE = [
  [0, 0], [1.05, 0], [1.1, 0.12], [1.05, 0.28], [0.85, 0.36], [0.9, 0.5], [0.72, 0.62],
  [0.5, 0.95], [0.38, 1.6], [0.33, 2.15], [0.62, 2.25], [0.62, 2.35], [0.4, 2.42],
  [0.55, 2.5], [0.4, 2.62], [0.5, 2.9], [0.6, 3.2], [0.45, 3.3], [0.14, 3.4], [0, 3.42],
].map(([x, y]) => new THREE.Vector2(x, y));

type Spin = { angle: number; velocity: number };

function King({ spin, color, idle, dragging }: { spin: RefObject<Spin>; color: string; idle: boolean; dragging: RefObject<unknown> }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    const s = spin.current!;
    if (idle && !dragging.current) {
      const frames = Math.min(delta, 0.1) * 60;
      s.angle += (s.velocity + 0.004) * frames;
      s.velocity *= Math.pow(0.95, frames);
    }
    if (group.current) group.current.rotation.y = s.angle;
  });
  const material = <meshStandardMaterial color={color} roughness={0.75} metalness={0} />;
  return (
    <group ref={group} position={[0, -2, 0]}>
      <mesh>
        <latheGeometry args={[PROFILE, 64]} />
        {material}
      </mesh>
      <mesh position={[0, 3.72, 0]}>
        <boxGeometry args={[0.18, 0.66, 0.18]} />
        {material}
      </mesh>
      <mesh position={[0, 3.8, 0]}>
        <boxGeometry args={[0.52, 0.18, 0.18]} />
        {material}
      </mesh>
    </group>
  );
}

export default function ChessPiece() {
  const { ref, reduced, colors, frameloop, ok } = useStage();
  const spin = useRef<Spin>({ angle: 0.4, velocity: 0 });
  const turn = (by: number) => {
    spin.current.angle += by;
    spin.current.velocity = reduced ? 0 : by;
  };
  const { handlers, dragging } = useDrag((dx) => turn(dx * 0.012));

  return (
    <div
      ref={ref}
      className="piece"
      role="img"
      aria-label="3D chess king. Drag or use the left and right arrow keys to spin it."
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        turn(e.key === "ArrowLeft" ? -0.2 : 0.2);
        invalidate();
      }}
      {...handlers}
    >
      {ok ? (
        <Canvas flat dpr={[1, 2]} frameloop={frameloop} camera={{ fov: 35, position: [0, 1.2, 8] }} onCreated={({ camera }) => camera.lookAt(0, 0, 0)}>
          <hemisphereLight args={["#ffffff", "#555555", 2]} />
          <directionalLight position={[4, 6, 5]} intensity={1.8} />
          <King spin={spin} color={colors.ink} idle={!reduced} dragging={dragging} />
        </Canvas>
      ) : <NoWebGL />}
    </div>
  );
}
