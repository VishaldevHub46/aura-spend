import { useEffect, useRef } from "react";
import * as THREE from "three";

export interface ThreeBackgroundLayerProps {
  colorMode: "light" | "dark";
}

interface ScenePalette {
  fogColor: number;
  fogDensity: number;
  knotColor: number;
  knotEmissive: number;
  knotOpacity: number;
  ringPrimary: number;
  ringPrimaryOpacity: number;
  ringSecondary: number;
  ringSecondaryOpacity: number;
  ribbonColor: number;
  ribbonOpacity: number;
  pointsColor: number;
  pointsOpacity: number;
  ambientIntensity: number;
  keyLightColor: number;
  keyLightIntensity: number;
  rimLightColor: number;
  rimLightIntensity: number;
}

const DARK_PALETTE: ScenePalette = {
  fogColor: 0x090807,
  fogDensity: 0.036,
  knotColor: 0x241c17,
  knotEmissive: 0x2c1104,
  knotOpacity: 0.94,
  ringPrimary: 0xf97316,
  ringPrimaryOpacity: 0.38,
  ringSecondary: 0xb5aca3,
  ringSecondaryOpacity: 0.2,
  ribbonColor: 0x1a1410,
  ribbonOpacity: 0.44,
  pointsColor: 0xfdba74,
  pointsOpacity: 0.34,
  ambientIntensity: 0.85,
  keyLightColor: 0xfaf6f1,
  keyLightIntensity: 2.25,
  rimLightColor: 0xf97316,
  rimLightIntensity: 2.8,
};

const LIGHT_PALETTE: ScenePalette = {
  fogColor: 0xeae8e3,
  fogDensity: 0.011,
  knotColor: 0x857f76,
  knotEmissive: 0x281308,
  knotOpacity: 0.58,
  ringPrimary: 0xb43e12,
  ringPrimaryOpacity: 0.58,
  ringSecondary: 0x625d56,
  ringSecondaryOpacity: 0.42,
  ribbonColor: 0xb8b3aa,
  ribbonOpacity: 0.36,
  pointsColor: 0x9a3412,
  pointsOpacity: 0.38,
  ambientIntensity: 0.96,
  keyLightColor: 0xf7f5f0,
  keyLightIntensity: 1.75,
  rimLightColor: 0xd97706,
  rimLightIntensity: 2.1,
};

interface SceneMutableHandles {
  fog: THREE.FogExp2;
  ambientLight: THREE.AmbientLight;
  keyLight: THREE.DirectionalLight;
  rimLight: THREE.PointLight;
  knotMat: THREE.MeshStandardMaterial;
  ringPrimaryMat: THREE.MeshStandardMaterial;
  ringSecondaryMat: THREE.MeshStandardMaterial;
  ribbonMat: THREE.MeshStandardMaterial;
  pointsMat: THREE.PointsMaterial;
  renderOnce: () => void;
}

function applyScenePalette(
  handles: SceneMutableHandles,
  mode: "light" | "dark"
) {
  const p = mode === "light" ? LIGHT_PALETTE : DARK_PALETTE;
  handles.fog.color.setHex(p.fogColor);
  handles.fog.density = p.fogDensity;

  handles.knotMat.color.setHex(p.knotColor);
  handles.knotMat.emissive.setHex(p.knotEmissive);
  handles.knotMat.opacity = p.knotOpacity;

  handles.ringPrimaryMat.color.setHex(p.ringPrimary);
  handles.ringPrimaryMat.opacity = p.ringPrimaryOpacity;
  handles.ringSecondaryMat.color.setHex(p.ringSecondary);
  handles.ringSecondaryMat.opacity = p.ringSecondaryOpacity;

  handles.ribbonMat.color.setHex(p.ribbonColor);
  handles.ribbonMat.opacity = p.ribbonOpacity;

  handles.pointsMat.color.setHex(p.pointsColor);
  handles.pointsMat.opacity = p.pointsOpacity;

  handles.ambientLight.intensity = p.ambientIntensity;
  handles.keyLight.color.setHex(p.keyLightColor);
  handles.keyLight.intensity = p.keyLightIntensity;
  handles.rimLight.color.setHex(p.rimLightColor);
  handles.rimLight.intensity = p.rimLightIntensity;
}

/**
 * Smooth sculptural WebGL + Three.js 3D background (zero wireframe grid lines):
 * combines an atmospheric satin torus-knot sculpture, dual metallic orbital bands,
 * and a flowing solid architectural silk ribbon that tracks subtle scroll & pointer motion.
 */
export function ThreeBackgroundLayer({
  colorMode,
}: ThreeBackgroundLayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handlesRef = useRef<SceneMutableHandles | null>(null);
  const initialModeRef = useRef(colorMode);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const palette =
      initialModeRef.current === "light" ? LIGHT_PALETTE : DARK_PALETTE;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const supportsFinePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(palette.fogColor, palette.fogDensity);
    scene.fog = fog;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 14.5);

    const ambientLight = new THREE.AmbientLight(
      0xffffff,
      palette.ambientIntensity
    );
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(
      palette.keyLightColor,
      palette.keyLightIntensity
    );
    keyLight.position.set(6, 9, 8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(
      palette.rimLightColor,
      palette.rimLightIntensity,
      36
    );
    rimLight.position.set(-5.5, -2.5, 6);
    scene.add(rimLight);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    // 1. Primary Smooth Sculptural Torus-Knot + Satin Orbital Rings (no wireframe grids)
    const sculptureGroup = new THREE.Group();
    const isDesktop = width >= 960;
    sculptureGroup.position.set(
      isDesktop ? 1.25 : 0.2,
      isDesktop ? 0.25 : 0.85,
      -2.3
    );
    sculptureGroup.scale.setScalar(isDesktop ? 0.96 : 0.68);
    scene.add(sculptureGroup);

    const knotGeo = new THREE.TorusKnotGeometry(2.15, 0.52, 96, 20, 2, 3);
    const knotMat = new THREE.MeshStandardMaterial({
      color: palette.knotColor,
      emissive: palette.knotEmissive,
      roughness: 0.34,
      metalness: 0.42,
      transparent: true,
      opacity: palette.knotOpacity,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    sculptureGroup.add(knotMesh);

    const ringPrimaryGeo = new THREE.TorusGeometry(4.1, 0.032, 12, 96);
    const ringPrimaryMat = new THREE.MeshStandardMaterial({
      color: palette.ringPrimary,
      roughness: 0.25,
      metalness: 0.72,
      transparent: true,
      opacity: palette.ringPrimaryOpacity,
    });
    const ringPrimary = new THREE.Mesh(ringPrimaryGeo, ringPrimaryMat);
    ringPrimary.rotation.set(Math.PI / 2.6, -0.4, 0.22);
    sculptureGroup.add(ringPrimary);

    const ringSecondaryGeo = new THREE.TorusGeometry(5.25, 0.022, 12, 108);
    const ringSecondaryMat = new THREE.MeshStandardMaterial({
      color: palette.ringSecondary,
      roughness: 0.3,
      metalness: 0.65,
      transparent: true,
      opacity: palette.ringSecondaryOpacity,
    });
    const ringSecondary = new THREE.Mesh(ringSecondaryGeo, ringSecondaryMat);
    ringSecondary.rotation.set(-Math.PI / 3.0, 0.52, -0.18);
    sculptureGroup.add(ringSecondary);

    // 2. Smooth Shaded Sculpted Silk Wave Surface (wireframe: false -> organic liquid curve)
    const ribbonGeo = new THREE.PlaneGeometry(38, 18, 20, 10);
    ribbonGeo.rotateX(-Math.PI / 2.25);
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: palette.ribbonColor,
      roughness: 0.55,
      metalness: 0.18,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: palette.ribbonOpacity,
    });
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.position.set(0, -4.35, -5.2);
    scene.add(ribbonMesh);

    const ribbonPos = ribbonGeo.attributes.position as THREE.BufferAttribute;
    const ribbonBaseX = new Float32Array(ribbonPos.count);
    const ribbonBaseZ = new Float32Array(ribbonPos.count);
    for (let i = 0; i < ribbonPos.count; i += 1) {
      ribbonBaseX[i] = ribbonPos.getX(i);
      ribbonBaseZ[i] = ribbonPos.getZ(i);
    }

    const updateRibbon = (elapsed: number) => {
      for (let i = 0; i < ribbonPos.count; i += 1) {
        const bx = ribbonBaseX[i];
        const bz = ribbonBaseZ[i];
        const wave =
          Math.sin(bx * 0.24 + elapsed * 0.55) * 0.55 +
          Math.cos(bz * 0.32 - elapsed * 0.42) * 0.42;
        ribbonPos.setY(i, wave);
      }
      ribbonPos.needsUpdate = true;
      ribbonGeo.computeVertexNormals();
    };

    // 3. Minimal Atmospheric Floating Motes
    const pointCount = 72;
    const pointPositions = new Float32Array(pointCount * 3);
    for (let i = 0; i < pointCount; i += 1) {
      const t = i * 0.61803398875;
      pointPositions[i * 3] = Math.sin(t * 7.1) * 13.0;
      pointPositions[i * 3 + 1] = Math.cos(t * 5.3) * 6.8;
      pointPositions[i * 3 + 2] = -2.2 - ((i % 17) * 0.45);
    }
    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(pointPositions, 3)
    );
    const pointsMat = new THREE.PointsMaterial({
      color: palette.pointsColor,
      size: 0.06,
      sizeAttenuation: true,
      transparent: true,
      opacity: palette.pointsOpacity,
    });
    const pointCloud = new THREE.Points(pointsGeo, pointsMat);
    scene.add(pointCloud);

    geometries.push(
      knotGeo,
      ringPrimaryGeo,
      ringSecondaryGeo,
      ribbonGeo,
      pointsGeo
    );
    materials.push(
      knotMat,
      ringPrimaryMat,
      ringSecondaryMat,
      ribbonMat,
      pointsMat
    );

    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let scrollFactor = 0;
    let contextLost = false;
    let rafId = 0;
    const startTime = performance.now();
    let lastFrameTime = 0;
    const MIN_FRAME_INTERVAL_MS = 32;

    const updateViewportMetrics = () => {
      if (!container || contextLost) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;

      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h, false);

      const wide = w >= 960;
      sculptureGroup.scale.setScalar(wide ? 0.96 : 0.66);
    };

    const renderFrame = (elapsed: number) => {
      if (contextLost) return;

      smoothX += (pointerX - smoothX) * 0.045;
      smoothY += (pointerY - smoothY) * 0.045;

      const baseDesktop = (container.clientWidth || window.innerWidth) >= 960;
      const targetX = (baseDesktop ? 1.65 : 0.25) - scrollFactor * 2.6;
      const targetY = (baseDesktop ? 0.22 : 0.82) - scrollFactor * 0.8;
      sculptureGroup.position.x = targetX;
      sculptureGroup.position.y = targetY;

      knotMesh.rotation.y = elapsed * 0.14;
      knotMesh.rotation.x = elapsed * 0.08 + scrollFactor * 0.8;

      ringPrimary.rotation.z = 0.22 + elapsed * 0.07;
      ringSecondary.rotation.z = -0.18 - elapsed * 0.055;

      sculptureGroup.rotation.y = smoothX * 0.28;
      sculptureGroup.rotation.x = smoothY * 0.18;

      pointCloud.rotation.y = elapsed * 0.015 + smoothX * 0.05;
      pointCloud.position.y = scrollFactor * 1.1;

      camera.position.x = smoothX * 0.55;
      camera.position.y = 0.25 - smoothY * 0.35 - scrollFactor * 0.45;
      camera.lookAt(0, -0.25 - scrollFactor * 0.35, -2.0);

      updateRibbon(elapsed);
      renderer.render(scene, camera);
    };

    const renderOnce = () => {
      renderFrame((performance.now() - startTime) * 0.001);
    };

    handlesRef.current = {
      fog,
      ambientLight,
      keyLight,
      rimLight,
      knotMat,
      ringPrimaryMat,
      ringSecondaryMat,
      ribbonMat,
      pointsMat,
      renderOnce,
    };

    applyScenePalette(handlesRef.current, initialModeRef.current);

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointerX = (event.clientX / w - 0.5) * 2;
      pointerY = (event.clientY / h - 0.5) * 2;
    };

    const handleScroll = () => {
      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollFactor = Math.min(1, Math.max(0, window.scrollY / docHeight));
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      window.cancelAnimationFrame(rafId);
    };

    const resizeObserver = new ResizeObserver(updateViewportMetrics);
    resizeObserver.observe(container);
    window.addEventListener("resize", updateViewportMetrics, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    canvas.addEventListener("webglcontextlost", handleContextLost);

    if (supportsFinePointer) {
      window.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
    }

    const tick = (now: number) => {
      if (contextLost) return;
      if (!document.hidden && now - lastFrameTime >= MIN_FRAME_INTERVAL_MS) {
        lastFrameTime = now;
        renderFrame((now - startTime) * 0.001);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && !prefersReducedMotion && !contextLost) {
        renderOnce();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (prefersReducedMotion) {
      renderFrame(1.4);
    } else {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      handlesRef.current = null;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateViewportMetrics);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      canvas.removeEventListener("webglcontextlost", handleContextLost);

      for (const geo of geometries) geo.dispose();
      for (const mat of materials) mat.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    initialModeRef.current = colorMode;
    const handles = handlesRef.current;
    if (!handles) return;
    applyScenePalette(handles, colorMode);
    handles.renderOnce();
  }, [colorMode]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full opacity-95" />

      <div
        className="absolute inset-0"
        style={{
          background:
            colorMode === "light"
              ? "radial-gradient(ellipse 74% 52% at 50% 8%, rgba(180, 62, 18, 0.055) 0%, transparent 66%), radial-gradient(ellipse 92% 88% at 50% 45%, transparent 64%, rgba(208, 204, 195, 0.28) 100%)"
              : "radial-gradient(ellipse 68% 45% at 50% 8%, rgba(249, 115, 22, 0.09) 0%, transparent 65%), radial-gradient(ellipse 84% 78% at 50% 40%, transparent 48%, rgba(9, 8, 7, 0.56) 100%)",
        }}
      />
    </div>
  );
}
