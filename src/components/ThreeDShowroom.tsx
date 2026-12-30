import { useEffect, useRef, useState, ChangeEvent } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { CarHotspot, CarModel3D } from '../data/cars';
import { SketchfabShowroom } from './SketchfabShowroom';
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Lock,
  Unlock,
  Upload,
  ArrowLeft,
  Sun,
  Maximize2,
  Cpu,
  DoorClosed,
  Disc,
  Gauge,
  Info,
  Box,
} from 'lucide-react';

interface ThreeDShowroomProps {
  carId: string;
  carName: string;
  model3D?: CarModel3D;
  hotspots: CarHotspot[];
  showIcons?: boolean;
  onSelectHotspot: (hotspot: CarHotspot) => void;
  onBackToPhoto: () => void;
  isCalibrationMode?: boolean;
  onUpdateHotspot3D?: (hotspotId: string, coords: [number, number, number], normal?: [number, number, number]) => void;
  onCameraSample?: (camera: { eye: [number, number, number]; target: [number, number, number] }) => void;
  activeCalibrateHotspotId?: string;
}

const POLY_HAVEN_HDRI_MAP: Record<string, string> = {
  'ferrari-sf90-stradale': 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr',
  'ferrari-296-gtb': 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/venice_sunset_1k.hdr',
  'lamborghini-revuelto': 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/neon_photostudio_1k.hdr',
  'lamborghini-temerario': 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/rogland_clear_night_1k.hdr',
  'mclaren-750s': 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/kloofendal_48d_partly_cloudy_puresky_1k.hdr',
  'porsche-911-gt3-rs': 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/kiara_1_dawn_1k.hdr',
  'bugatti-chiron': 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr',
  'bugatti-tourbillon': 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/rogland_clear_night_1k.hdr',
  'koenigsegg-jesko': 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/kloofendal_48d_partly_cloudy_puresky_1k.hdr',
  'pagani-utopia': 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/venice_sunset_1k.hdr',
  'aston-martin-valhalla': 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/kiara_1_dawn_1k.hdr',
};

const DEFAULT_3D_OFFSETS: Record<string, [number, number, number]> = {
  headlights: [0.72, 0.56, 2.05],
  bonnet: [0, 0.72, 1.55],
  cockpit: [0.28, 1.04, 0.25],
  doors: [0.95, 0.62, 0.15],
  wheels: [0.94, 0.34, 1.32],
  engine: [0, 0.86, -1.15],
};

export function ThreeDShowroom({
  carId,
  carName,
  model3D,
  hotspots,
  showIcons = true,
  onSelectHotspot,
  onBackToPhoto,
  isCalibrationMode = false,
  onUpdateHotspot3D,
  onCameraSample,
  activeCalibrateHotspotId,
}: ThreeDShowroomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [canRotateCar, setCanRotateCar] = useState(false);
  const [modelUrl, setModelUrl] = useState<string | null>(null);
  const [modelStatus, setModelStatus] = useState<'checking' | 'missing' | 'loading' | 'ready' | 'error'>('checking');
  const [loadProgress, setLoadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [screenCoords, setScreenCoords] = useState<Record<string, { x: number; y: number; visible: boolean }>>({});
  const [custom3DAnchors, setCustom3DAnchors] = useState<Record<string, [number, number, number]>>(DEFAULT_3D_OFFSETS);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const carRootRef = useRef<THREE.Group | null>(null);
  const canRotateRef = useRef(canRotateCar);
  canRotateRef.current = canRotateCar;
  const hotspotsRef = useRef(hotspots);
  hotspotsRef.current = hotspots;
  const isCalibrationRef = useRef(isCalibrationMode);
  isCalibrationRef.current = isCalibrationMode;
  const activeCalibrateRef = useRef(activeCalibrateHotspotId);
  activeCalibrateRef.current = activeCalibrateHotspotId;
  const onUpdateHotspot3DRef = useRef(onUpdateHotspot3D);
  onUpdateHotspot3DRef.current = onUpdateHotspot3D;
  const showIconsRef = useRef(showIcons);
  showIconsRef.current = showIcons;
  const modelStatusRef = useRef(modelStatus);
  modelStatusRef.current = modelStatus;

  const anchorsRef = useRef(custom3DAnchors);
  anchorsRef.current = custom3DAnchors;

  // Revoke any uploaded blob URL on unmount or replacement
  useEffect(() => {
    return () => {
      if (modelUrl && modelUrl.startsWith('blob:')) {
        URL.revokeObjectURL(modelUrl);
      }
    };
  }, [modelUrl]);

  // Skip HEAD probes when official Sketchfab embed is configured; otherwise check /models/<carId>.glb
  useEffect(() => {
    if (model3D?.provider === 'sketchfab') {
      setModelUrl(null);
      setErrorMsg(null);
      setModelStatus('missing');
      return;
    }

    let cancelled = false;
    const isSmallDevice = window.innerWidth < 768;
    const candidates = isSmallDevice
      ? [`/models/${carId}-mobile.glb`, `/models/${carId}.glb`]
      : [`/models/${carId}.glb`];

    setModelStatus('checking');
    setModelUrl(null);
    setErrorMsg(null);

    (async () => {
      for (const candidate of candidates) {
        try {
          const res = await fetch(candidate, { method: 'HEAD' });
          const ctype = res.headers.get('content-type') || '';
          if (res.ok && !ctype.includes('text/html')) {
            if (!cancelled) {
              setModelUrl(candidate);
              setModelStatus('loading');
            }
            return;
          }
        } catch {
          // try next candidate
        }
      }
      if (!cancelled) {
        setModelStatus('missing');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [carId, model3D?.provider]);

  const handleLocalFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    setErrorMsg(null);
    setLoadProgress(0);
    setModelUrl(blobUrl);
    setModelStatus('loading');
    e.target.value = '';
  };

  useEffect(() => {
    if (!modelUrl || !containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09090b);
    scene.fog = new THREE.FogExp2(0x09090b, 0.032);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(3.8, 1.55, 4.4);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 0.55, 0);
    controls.minPolarAngle = 0.15;
    controls.maxPolarAngle = Math.PI * 0.485; // Keep camera above ground
    controls.minDistance = 2.6;
    controls.maxDistance = 8.5;
    controls.enablePan = false;
    controls.enabled = canRotateRef.current;
    controlsRef.current = controls;

    // HDRI Environment (Poly Haven CC0 with RoomEnvironment fallback)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    let envTexture: THREE.Texture | null = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    const hdriUrl = POLY_HAVEN_HDRI_MAP[carId];
    if (hdriUrl && !isSoftwareGl) {
      const rgbeLoader = new RGBELoader();
      rgbeLoader.load(
        hdriUrl,
        (hdr) => {
          const nextEnv = pmremGenerator.fromEquirectangular(hdr).texture;
          hdr.dispose();
          if (envTexture) envTexture.dispose();
          envTexture = nextEnv;
          scene.environment = nextEnv;
        },
        undefined,
        () => {
          // Keep RoomEnvironment fallback silently
        }
      );
    }

    // Studio & Rim Lighting
    const keyLight = new THREE.DirectionalLight(0xfff6eb, 2.2);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    const d = 4;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 1.1);
    rimLight.position.set(-5, 3.5, -5);
    scene.add(rimLight);

    // Shadow Catcher + Subtle Studio Floor
    const floorGeo = new THREE.CircleGeometry(14, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0e0e11,
      roughness: 0.72,
      metalness: 0.15,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const shadowGeo = new THREE.PlaneGeometry(10, 10);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.48 });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.002;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Optional Subtle Post-Processing (Skipped on Software WebGL / Mobile for 60fps smoothness)
    let composer: EffectComposer | null = null;
    if (!isSoftwareGl && !isMobile && !reducedMotion) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), 0.22, 0.35, 0.92));
    }

    const carRoot = new THREE.Group();
    scene.add(carRoot);
    carRootRef.current = carRoot;

    // Load Real GLB Model
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    let disposed = false;
    gltfLoader.load(
      modelUrl,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;

        // Normalize real-world scale (~4.7m length) and flush tire contact at y=0
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const targetLength = 4.7;
        const scale = targetLength / maxDim;
        model.scale.setScalar(scale);

        const scaledBox = new THREE.Box3().setFromObject(model);
        const center = new THREE.Vector3();
        scaledBox.getCenter(center);
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= scaledBox.min.y;

        // Enhance PBR automotive materials non-destructively
        model.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          obj.castShadow = !isSoftwareGl;
          obj.receiveShadow = !isSoftwareGl;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            const n = `${obj.name} ${m.name}`.toLowerCase();
            if (m instanceof THREE.MeshStandardMaterial) {
              if (/glass|window|windscreen|windshield/.test(n)) {
                m.roughness = 0.06;
                m.metalness = 0.1;
                m.transparent = true;
                m.opacity = Math.min(m.opacity ?? 0.45, 0.55);
              } else if (/tire|tyre|rubber/.test(n)) {
                m.roughness = Math.max(m.roughness, 0.78);
                m.metalness = 0.05;
              } else if (/carbon/.test(n)) {
                m.roughness = 0.28;
                m.metalness = 0.25;
              } else if (/paint|body|coat|lacquer|exterior/.test(n)) {
                m.roughness = Math.min(m.roughness, 0.18);
                m.envMapIntensity = 1.35;
              }
            }
          });
        });

        carRoot.add(model);
        setModelStatus('ready');
      },
      (xhr) => {
        if (xhr.total > 0) {
          setLoadProgress(Math.round((xhr.loaded / xhr.total) * 100));
        }
      },
      (err) => {
        if (disposed) return;
        setModelStatus('error');
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load GLB model.');
      }
    );

    // ?calibrate=1 3D raycasting click to place active hotspot on mesh surface
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const handleCanvasClick = (e: MouseEvent) => {
      const activeId = activeCalibrateRef.current;
      if (!isCalibrationRef.current || !activeId || !carRootRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(carRootRef.current.children, true);
      if (hits.length > 0) {
        const pt = hits[0].point;
        const next: [number, number, number] = [
          +pt.x.toFixed(3),
          +pt.y.toFixed(3),
          +pt.z.toFixed(3),
        ];
        setCustom3DAnchors((prev) => ({ ...prev, [activeId]: next }));
        onUpdateHotspot3DRef.current?.(activeId, next);
      }
    };
    renderer.domElement.addEventListener('click', handleCanvasClick);

    // Keyboard arrow orbit support around controls.target when rotation unlocked
    const yAxis = new THREE.Vector3(0, 1, 0);
    const orbitOffset = new THREE.Vector3();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!canRotateRef.current) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const step = e.key === 'ArrowLeft' ? 0.08 : -0.08;
      orbitOffset.copy(camera.position).sub(controls.target);
      orbitOffset.applyAxisAngle(yAxis, step);
      camera.position.copy(controls.target).add(orbitOffset);
      controls.update();
      e.preventDefault();
    };
    window.addEventListener('keydown', handleKeyDown);

    // Animation & 3D Hotspot Projection Loop (deduplicates React updates to avoid 60Hz churn)
    let rafId = 0;
    const tempV = new THREE.Vector3();
    const carCenter = new THREE.Vector3(0, 0.55, 0);
    const toPoint = new THREE.Vector3();
    const toCam = new THREE.Vector3();
    let lastSignature = '';
    let lastFrameTime = 0;

    const tick = (now = 0) => {
      rafId = requestAnimationFrame(tick);
      if (isSoftwareGl && now - lastFrameTime < 80) return;
      lastFrameTime = now;

      controls.enabled = canRotateRef.current;
      controls.update();

      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (modelStatusRef.current !== 'ready' || !showIconsRef.current) return;

      const nextCoords: Record<string, { x: number; y: number; visible: boolean }> = {};
      const anchors = anchorsRef.current;
      const parts: string[] = [];
      hotspotsRef.current.forEach((hs) => {
        const p = anchors[hs.id] || [0, 0.6, 0];
        tempV.set(p[0], p[1], p[2]);

        toPoint.copy(tempV).sub(carCenter).normalize();
        toCam.copy(camera.position).sub(tempV).normalize();
        const facingCamera = toPoint.dot(toCam) > -0.15;

        tempV.project(camera);
        const inFrustum =
          tempV.z < 1 && tempV.x >= -0.95 && tempV.x <= 0.95 && tempV.y >= -0.95 && tempV.y <= 0.95;

        const rx = Math.round((tempV.x * 0.5 + 0.5) * container.clientWidth);
        const ry = Math.round((-(tempV.y * 0.5) + 0.5) * container.clientHeight);
        const vis = facingCamera && inFrustum;
        nextCoords[hs.id] = { x: rx, y: ry, visible: vis };
        parts.push(`${hs.id}:${rx},${ry},${vis ? 1 : 0}`);
      });

      const sig = parts.join('|');
      if (sig !== lastSignature) {
        lastSignature = sig;
        setScreenCoords(nextCoords);
      }
    };
    tick();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      controls.dispose();
      dracoLoader.dispose();
      pmremGenerator.dispose();
      if (envTexture) envTexture.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            Object.values(m).forEach((val) => {
              if (val && typeof val === 'object' && 'isTexture' in val) {
                (val as THREE.Texture).dispose();
              }
            });
            m.dispose();
          });
        }
      });

      composer?.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [carId, modelUrl]);

  const handleZoom = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const offset = cam.position.clone().sub(ctrl.target);
    const nextDist = THREE.MathUtils.clamp(offset.length() * factor, 2.6, 8.5);
    offset.setLength(nextDist);
    cam.position.copy(ctrl.target).add(offset);
  };

  const handleResetView = () => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    cam.position.set(3.8, 1.55, 4.4);
    ctrl.target.set(0, 0.55, 0);
    ctrl.update();
  };

  const getHotspotIcon = (id: string) => {
    switch (id) {
      case 'headlights': return <Sun className="w-4 h-4 text-yellow-300" />;
      case 'bonnet': return <Maximize2 className="w-4 h-4 text-emerald-300" />;
      case 'engine': return <Cpu className="w-4 h-4 text-red-400" />;
      case 'doors': return <DoorClosed className="w-4 h-4 text-blue-300" />;
      case 'wheels': return <Disc className="w-4 h-4 text-orange-300" />;
      case 'cockpit': return <Gauge className="w-4 h-4 text-purple-300" />;
      default: return <Info className="w-4 h-4 text-white" />;
    }
  };

  const getHotspotBorderClass = (id: string) => {
    switch (id) {
      case 'headlights': return 'border-yellow-400';
      case 'bonnet': return 'border-emerald-400';
      case 'engine': return 'border-red-500';
      case 'doors': return 'border-blue-400';
      case 'wheels': return 'border-orange-400';
      case 'cockpit': return 'border-purple-400';
      default: return 'border-white';
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-neutral-950 overflow-hidden rounded-3xl border border-neutral-800 shadow-2xl">
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        onChange={handleLocalFileUpload}
        className="hidden"
      />

      {/* Use Official Sketchfab 3D Embed when configured and no local .glb override is loaded */}
      {modelStatus === 'missing' && model3D?.provider === 'sketchfab' ? (
        <SketchfabShowroom
          carName={carName}
          model3D={model3D}
          hotspots={hotspots}
          showIcons={showIcons}
          onSelectHotspot={onSelectHotspot}
          onBackToPhoto={onBackToPhoto}
          onRequestLocalUpload={() => fileInputRef.current?.click()}
          isCalibrationMode={isCalibrationMode}
          activeCalibrateHotspotId={activeCalibrateHotspotId}
          onUpdateHotspot3D={onUpdateHotspot3D}
          onCameraSample={onCameraSample}
        />
      ) : (
        <>
          {/* Awaiting Approved Model State — Never shows a rough substitute */}
          {(modelStatus === 'checking' || modelStatus === 'missing' || modelStatus === 'error') && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 text-center bg-neutral-950/95 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-red-600/10 border border-red-500/30 flex items-center justify-center">
                <Box className="w-6 h-6 text-red-400" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <h3 className="text-lg font-bold text-white">
                  {modelStatus === 'checking' ? `Checking ${carName} 3D Asset...` : `${carName} — Approved 3D Model Needed`}
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  {modelStatus === 'error'
                    ? errorMsg
                    : `Until you approve or upload the licensed .glb model for ${carName}, this showcase keeps the verified Wikimedia photograph with no rough substitutes.`}
                </p>
              </div>
              {modelStatus !== 'checking' && (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    onClick={onBackToPhoto}
                    className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-lg transition-all"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>View Verified Photo</span>
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 rounded-xl text-xs font-semibold transition-all"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Preview Approved .glb File</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Loading Progress Overlay */}
          {modelStatus === 'loading' && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-neutral-950/90 space-y-3">
              <div className="w-48 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-500 transition-all duration-200"
                  style={{ width: `${Math.max(10, loadProgress)}%` }}
                />
              </div>
              <span className="text-xs font-mono text-neutral-300">
                Loading {carName} 3D ({loadProgress}%)
              </span>
            </div>
          )}

          {/* 3D WebGL Canvas Container */}
          <div
            ref={containerRef}
            className={`relative w-full h-full ${canRotateCar ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
          />

          {/* 3D World-Attached Hotspots */}
          {modelStatus === 'ready' && showIcons &&
            Object.entries(screenCoords).map(([id, pos]) => {
              const hs = hotspots.find((h) => h.id === id);
              if (!hs || !pos.visible) return null;
              return (
                <button
                  key={id}
                  onClick={() => onSelectHotspot(hs)}
                  className="absolute z-20 group/pin w-11 h-11 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-white"
                  style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
                  title={hs.title}
                  aria-label={hs.title}
                >
                  <span
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-neutral-900/90 border-2 ${getHotspotBorderClass(hs.id)} shadow-xl flex items-center justify-center transition-transform group-hover/pin:scale-110`}
                  >
                    {getHotspotIcon(hs.id)}
                  </span>
                </button>
              );
            })}
        </>
      )}

      {/* 3D Showroom Controls (No backdrop-blur over WebGL canvas) */}
      {modelStatus === 'ready' && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-neutral-950/95 border border-neutral-800 px-3 py-2 rounded-2xl shadow-2xl">
          <button
            onClick={() => setCanRotateCar((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              canRotateCar
                ? 'bg-amber-500 text-black'
                : 'bg-neutral-800 text-neutral-200 hover:bg-neutral-700'
            }`}
            title="Toggle 360° Car Rotation vs Page Scrolling"
          >
            {canRotateCar ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            <span>{canRotateCar ? 'Rotating 360°' : 'Rotate Car'}</span>
          </button>
          <button
            onClick={() => handleZoom(0.85)}
            className="p-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl"
            title="Zoom In"
            aria-label="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleZoom(1.18)}
            className="p-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl"
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleResetView}
            className="p-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl"
            title="Reset Camera"
            aria-label="Reset Camera"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onBackToPhoto}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold"
          >
            Close 3D
          </button>
        </div>
      )}
    </div>
  );
}
