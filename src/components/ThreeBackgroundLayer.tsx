import { useEffect, useRef } from "react";
import * as THREE from "three";

export interface ThreeBackgroundLayerProps {
  colorMode: "light" | "dark";
}

interface ScenePalette {
  fogColor: number;
  fogDensity: number;
  coreSolid: number;
  coreOpacity: number;
  coreEdge: number;
  coreEdgeOpacity: number;
  outerWire: number;
  outerWireOpacity: number;
  ringPrimary: number;
  ringPrimaryOpacity: number;
  ringSecondary: number;
  ringSecondaryOpacity: number;
  terrainColor: number;
  terrainOpacity: number;
  pointsColor: number;
  pointsOpacity: number;
  ambientIntensity: number;
  keyLightColor: number;
  keyLightIntensity: number;
}

const DARK_PALETTE: ScenePalette = {
  fogColor: 0x09090b,
  fogDensity: 0.042,
  coreSolid: 0x16223d,
  coreOpacity: 0.42,
  coreEdge: 0x6ea0ff,
  coreEdgeOpacity: 0.55,
  outerWire: 0x6ea0ff,
  outerWireOpacity: 0.16,
  ringPrimary: 0x6ea0ff,
  ringPrimaryOpacity: 0.28,
  ringSecondary: 0x94a3b8,
  ringSecondaryOpacity: 0.16,
  terrainColor: 0x6ea0ff,
  terrainOpacity: 0.14,
  pointsColor: 0x93c5fd,
  pointsOpacity: 0.48,
  ambientIntensity: 0.7,
  keyLightColor: 0x6ea0ff,
  keyLightIntensity: 2.2,
};

const LIGHT_PALETTE: ScenePalette = {
  fogColor: 0xf1f3f6,
  fogDensity: 0.036,
  coreSolid: 0xe2e8f0,
  coreOpacity: 0.34,
  coreEdge: 0x334155,
  coreEdgeOpacity: 0.34,
  outerWire: 0x1e40af,
  outerWireOpacity: 0.16,
  ringPrimary: 0x1e40af,
  ringPrimaryOpacity: 0.22,
  ringSecondary: 0x475569,
  ringSecondaryOpacity: 0.16,
  terrainColor: 0x334155,
  terrainOpacity: 0.11,
  pointsColor: 0x1e40af,
  pointsOpacity: 0.28,
  ambientIntensity: 1.0,
  keyLightColor: 0x1e40af,
  keyLightIntensity: 1.25,
};

interface SceneMutableHandles {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  fog: THREE.FogExp2;
  ambientLight: THREE.AmbientLight;
  keyLight: THREE.PointLight;
  coreSolidMat: THREE.MeshStandardMaterial;
  coreEdgeMat: THREE.LineBasicMaterial;
  outerWireMat: THREE.LineBasicMaterial;
  ringPrimaryMat: THREE.MeshBasicMaterial;
  ringSecondaryMat: THREE.MeshBasicMaterial;
  terrainMat: THREE.MeshBasicMaterial;
  pointsMat: THREE.PointsMaterial;
  renderOnce: () => void;
}

function applyScenePalette(handles: SceneMutableHandles, mode: "light" | "dark") {
  const p = mode === "light" ? LIGHT_PALETTE : DARK_PALETTE;
  handles.fog.color.setHex(p.fogColor);
  handles.fog.density = p.fogDensity;

  handles.coreSolidMat.color.setHex(p.coreSolid);
  handles.coreSolidMat.opacity = p.coreOpacity;
  handles.coreEdgeMat.color.setHex(p.coreEdge);
  handles.coreEdgeMat.opacity = p.coreEdgeOpacity;
  handles.outerWireMat.color.setHex(p.outerWire);
  handles.outerWireMat.opacity = p.outerWireOpacity;

  handles.ringPrimaryMat.color.setHex(p.ringPrimary);
  handles.ringPrimaryMat.opacity = p.ringPrimaryOpacity;
  handles.ringSecondaryMat.color.setHex(p.ringSecondary);
  handles.ringSecondaryMat.opacity = p.ringSecondaryOpacity;

  handles.terrainMat.color.setHex(p.terrainColor);
  handles.terrainMat.opacity = p.terrainOpacity;

  handles.pointsMat.color.setHex(p.pointsColor);
  handles.pointsMat.opacity = p.pointsOpacity;

  handles.ambientLight.intensity = p.ambientIntensity;
  handles.keyLight.color.setHex(p.keyLightColor);
  handles.keyLight.intensity = p.keyLightIntensity;
}

/**
 * Architectural WebGL + Three.js 3D geometric background layer:
 * renders an interactive faceted crystal lattice, orbital gyres, and a topological
 * cashflow elevation surface with gentle pointer parallax and zero DOM overhead.
 */
export function ThreeBackgroundLayer({ colorMode }: ThreeBackgroundLayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handlesRef = useRef<SceneMutableHandles | null>(null);
  const initialModeRef = useRef(colorMode);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const palette = initialModeRef.current === "light" ? LIGHT_PALETTE : DARK_PALETTE;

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

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 13.5);

    const ambientLight = new THREE.AmbientLight(0xffffff, palette.ambientIntensity);
    scene.add(ambientLight);

    const keyLight = new THREE.PointLight(
      palette.keyLightColor,
      palette.keyLightIntensity,
      36
    );
    keyLight.position.set(6.5, 4.5, 7);
    scene.add(keyLight);

    // Track geometries & materials for strict unmount disposal
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    // 1. Primary Architectural Vault Assembly (positioned cleanly in the right-hand focal depth)
    const vaultGroup = new THREE.Group();
    const isDesktop = width >= 960;
    vaultGroup.position.set(isDesktop ? 3.15 : 0.35, isDesktop ? 0.55 : 1.15, -2.3);
    vaultGroup.scale.setScalar(isDesktop ? 0.94 : 0.68);
    scene.add(vaultGroup);

    const coreGeo = new THREE.IcosahedronGeometry(1.9, 0);
    const coreSolidMat = new THREE.MeshStandardMaterial({
      color: palette.coreSolid,
      transparent: true,
      opacity: palette.coreOpacity,
      roughness: 0.35,
      metalness: 0.65,
      flatShading: true,
      depthWrite: false,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreSolidMat);
    vaultGroup.add(coreMesh);

    const coreEdgeGeo = new THREE.EdgesGeometry(coreGeo);
    const coreEdgeMat = new THREE.LineBasicMaterial({
      color: palette.coreEdge,
      transparent: true,
      opacity: palette.coreEdgeOpacity,
    });
    const coreEdges = new THREE.LineSegments(coreEdgeGeo, coreEdgeMat);
    vaultGroup.add(coreEdges);

    const outerGeo = new THREE.IcosahedronGeometry(3.25, 1);
    const outerWireGeo = new THREE.EdgesGeometry(outerGeo);
    const outerWireMat = new THREE.LineBasicMaterial({
      color: palette.outerWire,
      transparent: true,
      opacity: palette.outerWireOpacity,
    });
    const outerWireMesh = new THREE.LineSegments(outerWireGeo, outerWireMat);
    vaultGroup.add(outerWireMesh);

    const ringPrimaryGeo = new THREE.TorusGeometry(4.35, 0.014, 8, 128);
    const ringPrimaryMat = new THREE.MeshBasicMaterial({
      color: palette.ringPrimary,
      transparent: true,
      opacity: palette.ringPrimaryOpacity,
    });
    const ringPrimary = new THREE.Mesh(ringPrimaryGeo, ringPrimaryMat);
    ringPrimary.rotation.set(Math.PI / 2.7, -0.35, 0.2);
    vaultGroup.add(ringPrimary);

    const ringSecondaryGeo = new THREE.TorusGeometry(5.55, 0.011, 8, 144);
    const ringSecondaryMat = new THREE.MeshBasicMaterial({
      color: palette.ringSecondary,
      transparent: true,
      opacity: palette.ringSecondaryOpacity,
    });
    const ringSecondary = new THREE.Mesh(ringSecondaryGeo, ringSecondaryMat);
    ringSecondary.rotation.set(-Math.PI / 3.1, 0.48, -0.15);
    vaultGroup.add(ringSecondary);

    // 2. Topological Cashflow Elevation Surface (horizon wireframe wave)
    const terrainGeo = new THREE.PlaneGeometry(34, 18, 22, 12);
    terrainGeo.rotateX(-Math.PI / 2.15);
    const terrainMat = new THREE.MeshBasicMaterial({
      color: palette.terrainColor,
      wireframe: true,
      transparent: true,
      opacity: palette.terrainOpacity,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.set(0, -3.95, -5.2);
    scene.add(terrainMesh);

    const terrainPos = terrainGeo.attributes.position as THREE.BufferAttribute;
    const terrainBaseX = new Float32Array(terrainPos.count);
    const terrainBaseZ = new Float32Array(terrainPos.count);
    for (let i = 0; i < terrainPos.count; i += 1) {
      terrainBaseX[i] = terrainPos.getX(i);
      terrainBaseZ[i] = terrainPos.getZ(i);
    }

    const updateTerrain = (elapsed: number) => {
      for (let i = 0; i < terrainPos.count; i += 1) {
        const bx = terrainBaseX[i];
        const bz = terrainBaseZ[i];
        const wave =
          Math.sin(bx * 0.36 + elapsed * 0.65) * 0.42 +
          Math.cos(bz * 0.42 - elapsed * 0.5) * 0.32;
        terrainPos.setY(i, wave);
      }
      terrainPos.needsUpdate = true;
    };

    // 3. Ambient Data Constellation Cloud
    const pointCount = 135;
    const pointPositions = new Float32Array(pointCount * 3);
    for (let i = 0; i < pointCount; i += 1) {
      // Deterministic harmonic spatial spread (clean & repeatable)
      const t = i * 0.61803398875;
      pointPositions[i * 3] = Math.sin(t * 7.3) * 12.5;
      pointPositions[i * 3 + 1] = Math.cos(t * 5.1) * 7.0;
      pointPositions[i * 3 + 2] = -2.0 - ((i % 19) * 0.45);
    }
    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(pointPositions, 3)
    );
    const pointsMat = new THREE.PointsMaterial({
      color: palette.pointsColor,
      size: 0.055,
      sizeAttenuation: true,
      transparent: true,
      opacity: palette.pointsOpacity,
    });
    const pointCloud = new THREE.Points(pointsGeo, pointsMat);
    scene.add(pointCloud);

    geometries.push(
      coreGeo,
      coreEdgeGeo,
      outerGeo,
      outerWireGeo,
      ringPrimaryGeo,
      ringSecondaryGeo,
      terrainGeo,
      pointsGeo
    );
    materials.push(
      coreSolidMat,
      coreEdgeMat,
      outerWireMat,
      ringPrimaryMat,
      ringSecondaryMat,
      terrainMat,
      pointsMat
    );

    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let scrollFactor = 0;
    let contextLost = false;
    let rafId = 0;
    let startTime = performance.now();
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
      vaultGroup.position.x = wide ? 3.15 : 0.35;
      vaultGroup.position.y = wide ? 0.55 : 1.15;
      vaultGroup.scale.setScalar(wide ? 0.94 : 0.68);
    };

    const renderFrame = (elapsed: number) => {
      if (contextLost) return;

      smoothX += (pointerX - smoothX) * 0.045;
      smoothY += (pointerY - smoothY) * 0.045;

      coreMesh.rotation.y = elapsed * 0.16;
      coreMesh.rotation.x = elapsed * 0.09;
      coreEdges.rotation.copy(coreMesh.rotation);

      outerWireMesh.rotation.y = -elapsed * 0.085;
      outerWireMesh.rotation.z = elapsed * 0.05;

      ringPrimary.rotation.z = 0.2 + elapsed * 0.08;
      ringSecondary.rotation.z = -0.15 - elapsed * 0.065;

      vaultGroup.rotation.y = smoothX * 0.32;
      vaultGroup.rotation.x = smoothY * 0.22;

      pointCloud.rotation.y = elapsed * 0.02 + smoothX * 0.06;
      pointCloud.position.y = scrollFactor * 1.4;

      camera.position.x = smoothX * 0.65;
      camera.position.y = 0.35 - smoothY * 0.45 - scrollFactor * 0.7;
      camera.lookAt(0, -0.15 - scrollFactor * 0.4, -1.6);

      updateTerrain(elapsed);
      renderer.render(scene, camera);
    };

    const renderOnce = () => {
      renderFrame((performance.now() - startTime) * 0.001);
    };

    handlesRef.current = {
      scene,
      camera,
      renderer,
      fog,
      ambientLight,
      keyLight,
      coreSolidMat,
      coreEdgeMat,
      outerWireMat,
      ringPrimaryMat,
      ringSecondaryMat,
      terrainMat,
      pointsMat,
      renderOnce,
    };

    // Apply current mode right away in case theme changed between mount ticks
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
      if (!document.hidden) {
        if (now - lastFrameTime >= MIN_FRAME_INTERVAL_MS) {
          lastFrameTime = now;
          const elapsed = (now - startTime) * 0.001;
          renderFrame(elapsed);
        }
      } else {
        startTime = now;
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

  // Synchronize WebGL lighting & material colors dynamically with Light / Dark mode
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
      {/* WebGL Three.js 3D architectural backdrop */}
      <canvas
        ref={canvasRef}
        className="block h-full w-full opacity-95"
      />

      {/* Subtle peripheral feathering keeping foreground copy readable without grey haze */}
      <div
        className="absolute inset-0"
        style={{
          background:
            colorMode === "light"
              ? "radial-gradient(ellipse 84% 76% at 50% 38%, transparent 48%, rgba(241, 243, 246, 0.45) 100%)"
              : "radial-gradient(ellipse 82% 72% at 50% 38%, transparent 42%, rgba(9, 9, 11, 0.58) 100%)",
        }}
      />
    </div>
  );
}
