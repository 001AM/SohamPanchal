// Posts as points in 3D: TF-IDF vectors, PCA layout, each linked to its two nearest neighbours.
import { useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useNavigate } from "react-router-dom";
import * as THREE from "three";
import { posts } from "../lib/content";
import { layout, similarity, vectors } from "../lib/project";
import { NoWebGL, useDrag, useStage } from "./stage";

function graph() {
  const vecs = vectors(posts.map((p) => `${p.title} ${p.tags.join(" ")} ${p.excerpt} ${p.html.replace(/<[^>]*>/g, " ")}`));
  const points = layout(vecs).map((p) => p.map((x) => x * 3.2) as [number, number, number]);
  const links = new Set<string>();
  vecs.forEach((v, i) => {
    vecs.map((w, j) => [similarity(v, w), j])
      .filter(([, j]) => j !== i)
      .sort((a, z) => z[0] - a[0])
      .slice(0, 2)
      .forEach(([, j]) => links.add(`${Math.min(i, j)}-${Math.max(i, j)}`));
  });
  const lines = new Float32Array([...links].flatMap((l) => l.split("-").flatMap((i) => points[Number(i)])));
  return { points, lines };
}

type SceneProps = ReturnType<typeof graph> & {
  rotation: RefObject<{ x: number; y: number }>;
  spin: boolean;
  hover: number | null;
  colors: ReturnType<typeof useStage>["colors"];
  onHover: (i: number | null) => void;
  onOpen: (i: number) => void;
};

function Nodes({ points, lines, rotation, spin, hover, colors, onHover, onOpen }: SceneProps) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    const r = rotation.current!;
    if (spin && hover === null) r.y += Math.min(delta, 0.1) * 0.12;
    group.current?.rotation.set(r.x, r.y, 0);
  });
  return (
    <group ref={group}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[lines, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={colors.ink} transparent opacity={0.2} />
      </lineSegments>
      {points.map((p, i) => (
        <mesh
          key={posts[i].slug}
          position={p}
          scale={hover === i ? 1.6 : 1}
          onPointerOver={(e) => { e.stopPropagation(); onHover(i); }}
          onPointerOut={() => onHover(null)}
          onClick={(e) => { e.stopPropagation(); if (e.delta < 5) onOpen(i); }}
        >
          <sphereGeometry args={[0.17, 20, 14]} />
          <meshLambertMaterial color={hover === i ? colors.ask : colors.bid} />
        </mesh>
      ))}
    </group>
  );
}

export default function ArticleMap() {
  const { ref, visible, reduced, colors, frameloop, ok } = useStage();
  const navigate = useNavigate();
  const data = useMemo(graph, []);
  const rotation = useRef({ x: 0.2, y: 0 });
  const [hover, setHover] = useState<number | null>(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const { handlers, dragging } = useDrag((dx, dy) => {
    rotation.current.y += dx * 0.008;
    rotation.current.x = Math.max(-1.2, Math.min(1.2, rotation.current.x + dy * 0.008));
  });

  return (
    <div className="map">
      <div
        ref={ref}
        className="map-stage"
        aria-hidden="true"
        {...handlers}
        onPointerMove={(e) => {
          handlers.onPointerMove(e);
          const box = e.currentTarget.getBoundingClientRect();
          setAt({ x: e.clientX - box.left, y: e.clientY - box.top });
        }}
        style={hover === null ? undefined : { cursor: "pointer" }}
      >
        {ok ? (
          <Canvas flat dpr={[1, 2]} frameloop={frameloop} camera={{ fov: 45, position: [0, 0, 10] }}>
            <ambientLight intensity={2} />
            <directionalLight position={[4, 6, 8]} intensity={1.4} />
            <Nodes
              {...data}
              rotation={rotation}
              spin={visible && !reduced && !dragging.current}
              hover={hover}
              colors={colors}
              onHover={setHover}
              onOpen={(i) => navigate(`/writing/${posts[i].slug}`)}
            />
          </Canvas>
        ) : <NoWebGL />}
        {hover !== null && <div className="map-label" style={{ left: at.x, top: at.y }}>{posts[hover].title}</div>}
      </div>
      <p className="map-note">Positions come from TF-IDF similarity between posts, not an LLM embedding. Drag to rotate, click a point to read.</p>
    </div>
  );
}
