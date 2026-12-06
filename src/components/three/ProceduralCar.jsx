import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TessellateModifier } from 'three/examples/jsm/modifiers/TessellateModifier.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// A coupe built from extruded side profiles, so no model download is needed.
// Units are roughly metres; the car faces +x and sits on y = 0.
export const WHEEL_R = 0.36;
const WHEEL_X = 1.35;
const BODY_BEVEL = 0.09;
const BODY_DEPTH = 1.8 - BODY_BEVEL * 2;
const CABIN_DEPTH = 1.2;
const CABIN_BEVEL = 0.08;

const smoothstep = (e0, e1, x) => {
  const t = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1);
  return t * t * (3 - 2 * t);
};

// Extrusions are slab-sided; squeeze z per vertex so the nose and tail taper in plan
// and the flanks lean inwards towards the roof (tumblehome), like real bodywork.
// The flat side caps are a handful of huge triangles, so subdivide first or the
// squeeze shows up as faceted seams in the reflections.
function sculpt(source, widthAt) {
  source.deleteAttribute('normal');
  source.deleteAttribute('uv');
  const geometry = mergeVertices(new TessellateModifier(0.1, 12).modify(source));
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    p.setZ(i, p.getZ(i) * widthAt(p.getX(i), p.getY(i)));
  }
  p.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

function makeBodyGeometry() {
  const arch = 0.52;
  const s = new THREE.Shape();
  s.moveTo(-2.15, 0.3);
  s.lineTo(-WHEEL_X - arch, 0.3);
  s.absarc(-WHEEL_X, WHEEL_R, arch, Math.PI, 0, true);
  s.lineTo(WHEEL_X - arch, 0.3);
  s.absarc(WHEEL_X, WHEEL_R, arch, Math.PI, 0, true);
  s.lineTo(2.12, 0.3);
  s.quadraticCurveTo(2.28, 0.34, 2.26, 0.52); // front bumper
  s.quadraticCurveTo(2.24, 0.7, 1.95, 0.78); // nose
  s.quadraticCurveTo(1.2, 0.86, 0.5, 0.92); // hood
  s.lineTo(-1.35, 0.95); // beltline
  s.quadraticCurveTo(-1.95, 0.97, -2.12, 0.86); // rear deck
  s.quadraticCurveTo(-2.26, 0.76, -2.24, 0.55); // tail
  s.quadraticCurveTo(-2.22, 0.34, -2.15, 0.3);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: BODY_DEPTH,
    bevelEnabled: true,
    bevelThickness: BODY_BEVEL,
    bevelSize: BODY_BEVEL,
    bevelSegments: 6,
    curveSegments: 40,
    steps: 6,
  });
  g.translate(0, 0, -BODY_DEPTH / 2);
  return sculpt(
    g,
    (x, y) => (1 - 0.16 * smoothstep(1.4, 2.4, x) - 0.1 * smoothstep(1.5, 2.4, -x)) * (1 - 0.09 * smoothstep(0.6, 1.0, y)),
  );
}

function makeCabinGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0.6, 0.86);
  s.quadraticCurveTo(0.05, 1.28, -0.25, 1.34); // windshield
  s.quadraticCurveTo(-0.65, 1.39, -1.0, 1.33); // roof
  s.quadraticCurveTo(-1.45, 1.2, -1.8, 0.88); // fastback
  s.lineTo(0.6, 0.86);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: CABIN_DEPTH,
    bevelEnabled: true,
    bevelThickness: CABIN_BEVEL,
    bevelSize: CABIN_BEVEL,
    bevelSegments: 6,
    curveSegments: 32,
    steps: 4,
  });
  g.translate(0, 0, -CABIN_DEPTH / 2);
  return sculpt(g, (x, y) => (1 - 0.32 * smoothstep(0.95, 1.42, y)) * (1 - 0.08 * smoothstep(0.1, 0.6, x)));
}

function Wheel({ position, side, spinRef, materials }) {
  const spin = useRef();
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.z -= spinRef.current * Math.min(dt, 0.05);
  });
  const face = side * 0.125;
  return (
    <group position={position}>
      <group ref={spin}>
        {/* Open tyre: tread plus two sidewalls, so the rim and caliper show through */}
        <mesh rotation-x={Math.PI / 2} material={materials.rubber}>
          <cylinderGeometry args={[WHEEL_R, WHEEL_R, 0.26, 48, 1, true]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position-z={s * 0.13} material={materials.rubber}>
            <ringGeometry args={[0.25, WHEEL_R, 48]} />
          </mesh>
        ))}
        <mesh rotation-x={Math.PI / 2} material={materials.rimDark}>
          <cylinderGeometry args={[0.25, 0.25, 0.24, 40, 1, true]} />
        </mesh>
        <mesh position-z={side * 0.03} material={materials.rimDark}>
          <circleGeometry args={[0.25, 40]} />
        </mesh>
        <mesh position-z={face} material={materials.rim}>
          <torusGeometry args={[0.245, 0.014, 10, 48]} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} rotation-z={(i * Math.PI * 2) / 5} position-z={face} material={materials.rim}>
            <boxGeometry args={[0.05, 0.47, 0.03]} />
          </mesh>
        ))}
        <mesh rotation-x={Math.PI / 2} position-z={face + side * 0.01} material={materials.rim}>
          <cylinderGeometry args={[0.06, 0.06, 0.03, 24]} />
        </mesh>
      </group>
      {/* Brake caliper stays put while the wheel turns */}
      <mesh position={[0.1, 0.11, side * 0.075]} rotation-z={-0.6} material={materials.caliper}>
        <boxGeometry args={[0.1, 0.18, 0.06]} />
      </mesh>
    </group>
  );
}

export default function ProceduralCar({ paint = '#8EC5E8', spinRef }) {
  const body = useMemo(makeBodyGeometry, []);
  const cabin = useMemo(makeCabinGeometry, []);
  const target = useMemo(() => new THREE.Color(paint), [paint]);

  const materials = useMemo(
    () => ({
      paint: new THREE.MeshPhysicalMaterial({
        color: paint,
        metalness: 0.55,
        roughness: 0.28,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.3,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#22303f',
        metalness: 0.65,
        roughness: 0.05,
        clearcoat: 1,
        envMapIntensity: 2.6,
      }),
      rubber: new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.85, side: THREE.DoubleSide }),
      rim: new THREE.MeshStandardMaterial({ color: '#d9dde1', metalness: 1, roughness: 0.22 }),
      rimDark: new THREE.MeshStandardMaterial({
        color: '#2b3038', metalness: 0.8, roughness: 0.4, side: THREE.DoubleSide,
      }),
      caliper: new THREE.MeshStandardMaterial({ color: '#F26B1D', roughness: 0.4 }),
      head: new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e8f4ff', emissiveIntensity: 2.2 }),
      tail: new THREE.MeshStandardMaterial({ color: '#5a0a0a', emissive: '#ff2a1a', emissiveIntensity: 1.8 }),
      trim: new THREE.MeshStandardMaterial({ color: '#0e1116', roughness: 0.5, metalness: 0.4 }),
    }),
    // Materials are built once; paint changes are eased in useFrame below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useFrame((_, dt) => {
    materials.paint.color.lerp(target, 1 - Math.pow(0.002, Math.min(dt, 0.05)));
  });

  const wheelZ = 0.8;
  return (
    <group>
      <mesh geometry={body} material={materials.paint} />
      <mesh geometry={cabin} material={materials.glass} />

      {/* Lights and trim */}
      {[-1, 1].map((side) => (
        <mesh key={`h${side}`} position={[2.24, 0.66, side * 0.52]} rotation-z={-0.42} material={materials.head}>
          <boxGeometry args={[0.2, 0.035, 0.36]} />
        </mesh>
      ))}
      <mesh position={[-2.3, 0.8, 0]} material={materials.tail}>
        <boxGeometry args={[0.06, 0.04, 1.36]} />
      </mesh>
      <mesh position={[2.31, 0.42, 0]} material={materials.trim}>
        <boxGeometry args={[0.06, 0.12, 0.9]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={`m${side}`} position={[0.4, 1.02, side * 0.86]} material={materials.paint}>
          <boxGeometry args={[0.18, 0.08, 0.12]} />
        </mesh>
      ))}

      {[
        [WHEEL_X, wheelZ],
        [WHEEL_X, -wheelZ],
        [-WHEEL_X, wheelZ],
        [-WHEEL_X, -wheelZ],
      ].map(([x, z]) => (
        <Wheel
          key={`${x}${z}`}
          position={[x, WHEEL_R, z]}
          side={Math.sign(z)}
          spinRef={spinRef}
          materials={materials}
        />
      ))}
    </group>
  );
}
