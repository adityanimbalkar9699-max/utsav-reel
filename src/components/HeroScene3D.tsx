import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { PaletteTokens, SculptureKind } from '../types';

interface HeroScene3DProps {
  sculpture: SculptureKind;
  palette: PaletteTokens;
  scrollProgressRef: React.MutableRefObject<number>;
  className?: string;
}

function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#f6efe2');

  const key = new THREE.Mesh(
    new THREE.SphereGeometry(5, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#fff7e6' }),
  );
  key.position.set(10, 9, 8);
  envScene.add(key);

  const warmBounce = new THREE.Mesh(
    new THREE.SphereGeometry(6, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#e9c77f' }),
  );
  warmBounce.position.set(-10, -4, 5);
  envScene.add(warmBounce);

  const softBack = new THREE.Mesh(
    new THREE.SphereGeometry(5, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#f2e8da' }),
  );
  softBack.position.set(0, 8, -10);
  envScene.add(softBack);

  const rt = pmrem.fromScene(envScene, 0.045);
  pmrem.dispose();
  key.geometry.dispose();
  warmBounce.geometry.dispose();
  softBack.geometry.dispose();
  return rt.texture;
}

function createPetalGeometry(length = 0.85, width = 0.28, thickness = 0.035): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width, length * 0.28, width * 0.92, length * 0.72, 0, length);
  shape.bezierCurveTo(-width * 0.92, length * 0.72, -width, length * 0.28, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.018,
    bevelThickness: 0.018,
    curveSegments: 24,
  });
  geo.center();
  return geo;
}

function createFiligreeMandala(kind: SculptureKind, palette: PaletteTokens): THREE.Group {
  const group = new THREE.Group();

  // Refined heirloom jewelry materials: antique brushed gold, champagne satin, cultured pearl, subtle tinted enamel
  const antiqueGold = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(palette.gold),
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.4,
    clearcoatRoughness: 0.2,
  });

  const champagneGold = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#dfc080'),
    metalness: 0.86,
    roughness: 0.28,
    clearcoat: 0.3,
  });

  const enamelAccent = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(palette.accent),
    metalness: 0.35,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });

  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#fbf7ef'),
    metalness: 0.06,
    roughness: 0.14,
    clearcoat: 0.92,
    sheen: 0.7,
    sheenColor: new THREE.Color('#fff1d4'),
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#fffaf0'),
    metalness: 0.04,
    roughness: 0.08,
    transmission: 0.76,
    thickness: 0.5,
    ior: 1.48,
    transparent: true,
    opacity: 0.85,
  });

  // Outer fine scalloped wireframe halo (always delicate, never heavy)
  const haloOuter = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.018, 16, 128), antiqueGold);
  group.add(haloOuter);

  const haloInner = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.011, 14, 128), champagneGold);
  group.add(haloInner);

  if (kind === 'toran-rings') {
    // Maharashtrian Mundavalya heirloom pearl & zari medallion
    const pearlGeo = new THREE.SphereGeometry(0.046, 16, 16);
    const count = 36;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      const p = new THREE.Mesh(pearlGeo, i % 6 === 0 ? enamelAccent : pearlMat);
      p.position.set(Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0);
      group.add(p);
    }

    // Delicate intertwined gold orbit rings (museum armillary feel)
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.022, 20, 108), antiqueGold);
    r1.rotation.set(0.32, 0.45, 0);
    group.add(r1);

    const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.016, 20, 100), champagneGold);
    r2.rotation.set(-0.42, -0.35, 0.2);
    group.add(r2);

    // Sculpted 8-petal gold filigree rosette
    const petalGeo = createPetalGeometry(0.56, 0.16, 0.025);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, i % 2 === 0 ? antiqueGold : pearlMat);
      petal.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0);
      petal.rotation.z = a - Math.PI / 2;
      group.add(petal);
    }

    // Center crystal drop with gold bezel
    const centerRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.02, 16, 64), enamelAccent);
    group.add(centerRing);
    const centerGem = new THREE.Mesh(new THREE.SphereGeometry(0.22, 28, 28), glassMat);
    centerGem.scale.set(1, 1, 0.55);
    group.add(centerGem);

    // Graceful pearl mundavalya hanging drops along lower arc
    const dropGeo = new THREE.SphereGeometry(0.036, 12, 12);
    for (let i = -4; i <= 4; i += 1) {
      const a = -Math.PI / 2 + i * 0.18;
      const len = 3 - Math.floor(Math.abs(i) / 2);
      for (let j = 1; j <= len; j += 1) {
        const drop = new THREE.Mesh(dropGeo, j === len ? antiqueGold : pearlMat);
        drop.position.set(Math.cos(a) * 1.62, Math.sin(a) * 1.62 - j * 0.12, 0);
        group.add(drop);
      }
    }
  } else if (kind === 'temple-gopuram') {
    // South Indian Kolam & Brass Lotus Medallion
    const outerPetal = createPetalGeometry(0.66, 0.22, 0.028);
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const p = new THREE.Mesh(outerPetal, i % 3 === 0 ? enamelAccent : antiqueGold);
      p.position.set(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0);
      p.rotation.z = a - Math.PI / 2;
      p.rotation.x = 0.15;
      group.add(p);
    }

    const kolam = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.018, 16, 8), champagneGold);
    kolam.position.z = 0.08;
    group.add(kolam);

    const pearlGeo = new THREE.SphereGeometry(0.044, 14, 14);
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      const bead = new THREE.Mesh(pearlGeo, pearlMat);
      bead.position.set(Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0);
      group.add(bead);
    }

    const centerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 2), glassMat);
    centerGem.scale.set(1, 1, 0.5);
    centerGem.position.z = 0.12;
    group.add(centerGem);
  } else if (kind === 'mughal-arch') {
    // Royal Nikah: Scalloped brass lattice ring + offset crescent arc + emerald drop
    const outerLat = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.024, 20, 12), antiqueGold);
    group.add(outerLat);

    const crescent = new THREE.Mesh(
      new THREE.TorusGeometry(0.96, 0.058, 24, 96, Math.PI * 1.48),
      champagneGold,
    );
    crescent.rotation.z = Math.PI * 0.42;
    group.add(crescent);

    const innerStar = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.018, 12, 8), enamelAccent);
    innerStar.rotation.z = Math.PI / 8;
    group.add(innerStar);

    const pearlGeo = new THREE.SphereGeometry(0.044, 14, 14);
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2;
      const bead = new THREE.Mesh(pearlGeo, i % 2 === 0 ? pearlMat : antiqueGold);
      bead.position.set(Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0);
      group.add(bead);
    }

    const starGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), glassMat);
    starGem.position.set(0.18, 0.22, 0.08);
    group.add(starGem);
  } else if (kind === 'prism-bands') {
    // Global Modern Interlocked Architectural Champagne-Gold Rings
    const bandA = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.072, 32, 120), antiqueGold);
    bandA.position.x = -0.32;
    bandA.rotation.set(0.42, -0.38, 0.16);
    group.add(bandA);

    const bandB = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.062, 32, 120), champagneGold);
    bandB.position.x = 0.32;
    bandB.rotation.set(-0.36, 0.54, -0.18);
    group.add(bandB);

    const bandAccent = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.016, 16, 120), enamelAccent);
    bandAccent.rotation.set(0.82, 0.25, 0);
    group.add(bandAccent);

    const centerPrism = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 1), glassMat);
    group.add(centerPrism);
  } else {
    // Royal Rajasthani / North Indian / Bengali Sculpted Smooth Lotus Mandala
    const outerPetalGeo = createPetalGeometry(0.72, 0.24, 0.032);
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const p = new THREE.Mesh(outerPetalGeo, antiqueGold);
      p.position.set(Math.cos(a) * 1.02, Math.sin(a) * 1.02, -0.02);
      p.rotation.z = a - Math.PI / 2;
      p.rotation.x = 0.18;
      group.add(p);
    }

    const innerPetalGeo = createPetalGeometry(0.5, 0.17, 0.028);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const p = new THREE.Mesh(innerPetalGeo, i % 2 === 0 ? enamelAccent : champagneGold);
      p.position.set(Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0.09);
      p.rotation.z = a - Math.PI / 2;
      p.rotation.x = 0.3;
      group.add(p);
    }

    const seedRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 16, 64), antiqueGold);
    seedRing.position.z = 0.14;
    group.add(seedRing);

    const centerPearl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 28), pearlMat);
    centerPearl.scale.set(1, 1, 0.56);
    centerPearl.position.z = 0.14;
    group.add(centerPearl);
  }

  return group;
}

export function HeroScene3D({
  sculpture,
  palette,
  scrollProgressRef,
  className = '',
}: HeroScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 420, container.clientHeight || 420);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const aspect = (container.clientWidth || 1) / (container.clientHeight || 1);
    const camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 40);
    camera.position.set(0, 0, 6.9);

    scene.add(new THREE.HemisphereLight('#fffaf0', '#d8c3a5', 1.1));
    const keyLight = new THREE.DirectionalLight('#fff2d6', 2.3);
    keyLight.position.set(4.5, 5.5, 5.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(palette.accent, 0.85);
    rimLight.position.set(-4.5, -2.5, -2.5);
    scene.add(rimLight);

    const mandala = createFiligreeMandala(sculpture, palette);
    scene.add(mandala);

    // Subtle floating gold dust / petal motes
    const particleCount = 68;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 5.2;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4.4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2.4;
      speeds[i] = 0.12 + Math.random() * 0.25;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: new THREE.Color('#dfc080'),
      size: 0.055,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = Math.max(100, container.clientWidth);
      const h = Math.max(100, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer?.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      const t = clock.getElapsedTime();
      const scrollP = scrollProgressRef.current || 0;

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      if (!prefersReduced) {
        mandala.rotation.y = Math.sin(t * 0.35) * 0.28 + pointer.x * 0.42 + scrollP * Math.PI * 1.1;
        mandala.rotation.x = Math.cos(t * 0.28) * 0.1 + pointer.y * 0.22 + scrollP * 0.24;
        mandala.rotation.z = t * 0.06;
        mandala.position.y = Math.sin(t * 0.6) * 0.08 + scrollP * -0.25;

        const attr = pGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i += 1) {
          let y = attr.getY(i) + (speeds[i] ?? 0.18) * 0.006;
          if (y > 2.3) y = -2.3;
          attr.setY(i, y);
        }
        attr.needsUpdate = true;
        particles.rotation.y = -t * 0.03;
      }

      camera.position.z = 6.9 - scrollP * 0.55;
      renderer?.render(scene, camera);
      if (!prefersReduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      envTex.dispose();
      renderer?.dispose();
    };
  }, [sculpture, palette.gold, palette.accent, scrollProgressRef]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full ${className}`}
      aria-label="Interactive 3D heirloom wedding filigree sculpture"
      role="img"
    />
  );
}
