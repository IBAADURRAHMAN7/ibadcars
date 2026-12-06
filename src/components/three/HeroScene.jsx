import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import ProceduralCar, { WHEEL_R } from './ProceduralCar';

const INTRO_SECONDS = 2.4;
const INTRO_DISTANCE = 9;

function GLBCar({ url, paint }) {
  const { scene } = useGLTF(url);
  const target = useMemo(() => new THREE.Color(paint), [paint]);
  const { object, paintMaterials } = useMemo(() => {
    const c = scene.clone(true);
    const box = new THREE.Box3().setFromObject(c);
    const size = box.getSize(new THREE.Vector3());
    c.scale.setScalar(4.6 / Math.max(size.x, size.z));
    box.setFromObject(c);
    const center = box.getCenter(new THREE.Vector3());
    c.position.set(-center.x, -box.min.y, -center.z);
    const mats = new Set();
    c.traverse((o) => {
      if (!o.isMesh) return;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        if (/paint|body|carpaint|car_paint|exterior/i.test(m.name)) mats.add(m);
      });
    });
    return { object: c, paintMaterials: [...mats] };
  }, [scene]);
  useFrame((_, dt) => {
    const k = 1 - Math.pow(0.002, Math.min(dt, 0.05));
    paintMaterials.forEach((m) => m.color?.lerp(target, k));
  });
  return <primitive object={object} />;
}

function Turntable({ paint, reducedMotion, modelUrl }) {
  const table = useRef();
  const car = useRef();
  const spin = useRef(0);
  const start = useRef(null);
  const introDone = useRef(reducedMotion);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    if (!introDone.current) {
      if (start.current === null) start.current = state.clock.elapsedTime;
      const t = Math.min((state.clock.elapsedTime - start.current) / INTRO_SECONDS, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      car.current.position.x = -INTRO_DISTANCE * (1 - eased);
      // Wheel speed follows the car's actual velocity, so the tyres never skid.
      spin.current = (INTRO_DISTANCE * 3 * Math.pow(1 - t, 2)) / INTRO_SECONDS / WHEEL_R;
      if (t >= 1) {
        introDone.current = true;
        spin.current = 0;
      }
    } else if (!reducedMotion) {
      table.current.rotation.y += d * 0.16;
    }
  });

  return (
    <group ref={table}>
      <group ref={car} position-x={reducedMotion ? 0 : -INTRO_DISTANCE}>
        {modelUrl ? <GLBCar url={modelUrl} paint={paint} /> : <ProceduralCar paint={paint} spinRef={spin} />}
      </group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.002}>
        <circleGeometry args={[3.3, 96]} />
        <meshStandardMaterial color="#222f42" roughness={0.55} metalness={0.3} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.004}>
        <ringGeometry args={[3.3, 3.34, 128]} />
        <meshBasicMaterial color="#8EC5E8" transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

// Phones: pull the camera back so the whole car fits a tall frame.
// Desktop: the headline sits bottom-left, so shift the projection to put the car on the right.
// A view offset (rather than moving the orbit target) keeps drag-to-rotate centred on the car.
function ResponsiveCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const { width, height } = size;
    const aspect = width / height;
    const wide = width >= 900;
    const k = wide ? 1.3 : aspect < 1.2 ? 1.15 + (1.2 - aspect) * 1.3 : 1.15;
    camera.position.set(5.6 * k, 2.2 * k, 6.0 * k);
    if (wide) camera.setViewOffset(width, height, -width * 0.17, height * 0.04, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

export default function HeroScene({ paint, active = true, reducedMotion = false, modelUrl, onInteract }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [5.6, 2.2, 6], fov: 30, near: 0.1, far: 60 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      onPointerDown={onInteract}
    >
      <color attach="background" args={['#1A2433']} />
      <fog attach="fog" args={['#1A2433', 11, 22]} />
      <ResponsiveCamera />
      <ambientLight intensity={0.35} />
      <spotLight position={[3, 9, 4]} angle={0.45} penumbra={1} intensity={140} color="#ffffff" />
      <pointLight position={[-6, 2, -4]} intensity={30} color="#8EC5E8" />

      <Suspense fallback={null}>
        <Turntable paint={paint} reducedMotion={reducedMotion} modelUrl={modelUrl} />
      </Suspense>

      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[40, 48]} />
        <meshStandardMaterial color="#1A2433" roughness={1} />
      </mesh>
      <ContactShadows position={[0, 0.006, 0]} opacity={0.8} scale={10} blur={2.2} far={2.4} resolution={512} />

      {/* Studio light panels: these are what the paint and glass reflect */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[0, 6, -3]} rotation-x={Math.PI / 2} scale={[12, 0.6, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[0, 6, 3]} rotation-x={Math.PI / 2} scale={[12, 0.6, 1]} />
        <Lightformer form="rect" intensity={3} position={[-8, 1.5, 0]} rotation-y={Math.PI / 2} scale={[10, 1.5, 1]} color="#8EC5E8" />
        <Lightformer form="rect" intensity={2} position={[8, 1.5, 0]} rotation-y={-Math.PI / 2} scale={[10, 1.5, 1]} color="#ffd9c2" />
        <Lightformer form="ring" intensity={1.2} position={[0, 3, -9]} scale={4} color="#ffffff" />
      </Environment>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.6}
        minPolarAngle={Math.PI / 3.4}
        maxPolarAngle={Math.PI / 2.1}
        target={[0, 0.6, 0]}
      />
    </Canvas>
  );
}
