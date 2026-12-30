import { useEffect, useRef, useState, useCallback } from 'react';
import { CarHotspot, CarModel3D } from '../data/cars';
import {
  Vec3,
  computeCameraOrbitStep,
  computeCameraZoom,
  isHotspotFacingCamera,
  resolveSketchfabEmbedParams,
  separateOverlappingHotspots,
} from '../utils/hotspot3d';
import {
  loadSketchfabViewerSdk,
  SketchfabApi,
  SketchfabClickEvent,
  SketchfabEnvironment,
  SketchfabScreenCoords,
} from '../utils/sketchfabSdk';
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Lock,
  Unlock,
  ArrowLeft,
  Sun,
  Maximize2,
  Cpu,
  DoorClosed,
  Disc,
  Gauge,
  Info,
  ExternalLink,
  Sparkles,
  Upload,
} from 'lucide-react';

export type LightingMood = 'studio' | 'bright' | 'warm';

interface SketchfabShowroomProps {
  carName: string;
  model3D: CarModel3D;
  hotspots: CarHotspot[];
  showIcons?: boolean;
  onSelectHotspot: (hotspot: CarHotspot) => void;
  onBackToPhoto: () => void;
  onRequestLocalUpload?: () => void;
  isCalibrationMode?: boolean;
  activeCalibrateHotspotId?: string;
  onUpdateHotspot3D?: (hotspotId: string, coords: Vec3, normal?: Vec3) => void;
  onCameraSample?: (camera: { eye: Vec3; target: Vec3 }) => void;
}

interface ProjectedPin {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export function SketchfabShowroom({
  carName,
  model3D,
  hotspots,
  showIcons = true,
  onSelectHotspot,
  onBackToPhoto,
  onRequestLocalUpload,
  isCalibrationMode = false,
  activeCalibrateHotspotId,
  onUpdateHotspot3D,
  onCameraSample,
}: SketchfabShowroomProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const apiRef = useRef<SketchfabApi | null>(null);
  const baseEnvRef = useRef<SketchfabEnvironment | null>(null);
  const defaultCameraRef = useRef<{ eye: Vec3; target: Vec3 }>(model3D.cameraDefault);
  const modelCenterRef = useRef<Vec3>(model3D.cameraDefault.target);

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [progress, setProgress] = useState(18);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [canRotateCar, setCanRotateCar] = useState(false);
  const [lightingMood, setLightingMood] = useState<LightingMood>('studio');
  const [projectedPins, setProjectedPins] = useState<ProjectedPin[]>([]);
  const [projectionSupported, setProjectionSupported] = useState(true);
  const [cameraDebug, setCameraDebug] = useState<{ eye: Vec3; target: Vec3 } | null>(null);

  const canRotateRef = useRef(canRotateCar);
  canRotateRef.current = canRotateCar;
  const showIconsRef = useRef(showIcons);
  showIconsRef.current = showIcons;
  const lastPinsSignatureRef = useRef('');
  const isCalibrationRef = useRef(isCalibrationMode);
  isCalibrationRef.current = isCalibrationMode;
  const activeCalibrateRef = useRef(activeCalibrateHotspotId);
  activeCalibrateRef.current = activeCalibrateHotspotId;
  const onUpdateHotspot3DRef = useRef(onUpdateHotspot3D);
  onUpdateHotspot3DRef.current = onUpdateHotspot3D;
  const onCameraSampleRef = useRef(onCameraSample);
  onCameraSampleRef.current = onCameraSample;

  const isReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sync projected 3D hotspot pins against live Sketchfab camera
  const syncHotspots = useCallback(() => {
    const api = apiRef.current;
    const stage = stageRef.current;
    if (!api || !stage || typeof api.getCameraLookAt !== 'function') return;
    if (!showIconsRef.current && !isCalibrationRef.current) return;

    const width = stage.clientWidth || 800;
    const height = stage.clientHeight || 450;

    api.getCameraLookAt((camErr, cam) => {
      if (camErr || !cam?.position || !cam?.target) return;

      const eye: Vec3 = [cam.position[0], cam.position[1], cam.position[2]];
      const target: Vec3 = [cam.target[0], cam.target[1], cam.target[2]];

      if (isCalibrationRef.current) {
        const rounded = {
          eye: eye.map((n) => +n.toFixed(3)) as Vec3,
          target: target.map((n) => +n.toFixed(3)) as Vec3,
        };
        setCameraDebug(rounded);
        onCameraSampleRef.current?.(rounded);
      }

      const projectFn = api.getWorldToScreenCoordinates || api.worldToScreen;
      if (typeof projectFn !== 'function') {
        setProjectionSupported(false);
        return;
      }

      const rawPins: { id: string; x: number; y: number; visible: boolean }[] = [];
      let pending = hotspots.length;

      if (pending === 0) return;

      const finishBatch = () => {
        if (pending === 0) {
          const separated = separateOverlappingHotspots(rawPins, 42, { width, height, marginPx: 26 });
          const nextPins = separated.map((s) => ({
            id: s.id,
            x: Math.round(s.offsetX),
            y: Math.round(s.offsetY),
            visible: s.visible,
          }));
          const signature = nextPins.map((p) => `${p.id}:${p.x},${p.y},${p.visible ? 1 : 0}`).join('|');
          if (signature !== lastPinsSignatureRef.current) {
            lastPinsSignatureRef.current = signature;
            setProjectedPins(nextPins);
          }
        }
      };

      hotspots.forEach((hs) => {
        const anchor = model3D.anchors[hs.id];
        if (!anchor) {
          rawPins.push({ id: hs.id, x: -999, y: -999, visible: false });
          pending -= 1;
          finishBatch();
          return;
        }

        const facing = isHotspotFacingCamera({
          point: anchor.position,
          center: modelCenterRef.current,
          normal: anchor.normal,
          cameraPos: eye,
          threshold: -0.15,
        });

        const handleProjection = (arg1: unknown, arg2?: unknown) => {
          pending -= 1;
          const maybeCoords =
            (arg1 && typeof arg1 === 'object' && 'canvasCoord' in arg1 ? arg1 : arg2) as
              | SketchfabScreenCoords
              | undefined;
          if (!maybeCoords?.canvasCoord) {
            rawPins.push({ id: hs.id, x: -999, y: -999, visible: false });
          } else {
            const [cx, cy] = maybeCoords.canvasCoord;
            const inBounds = cx >= 18 && cx <= width - 18 && cy >= 18 && cy <= height - 18;
            rawPins.push({
              id: hs.id,
              x: cx,
              y: cy,
              visible: facing && inBounds,
            });
          }
          finishBatch();
        };

        if (typeof api.getWorldToScreenCoordinates === 'function') {
          api.getWorldToScreenCoordinates(anchor.position, handleProjection as (coords: SketchfabScreenCoords) => void);
        } else if (typeof api.worldToScreen === 'function') {
          api.worldToScreen(anchor.position, handleProjection);
        }
      });
    });
  }, [hotspots, model3D.anchors]);

  const syncHotspotsRef = useRef(syncHotspots);
  syncHotspotsRef.current = syncHotspots;

  // Re-project hotspots immediately when ?calibrate=1 edits anchors without reloading iframe
  useEffect(() => {
    if (status === 'ready') {
      syncHotspotsRef.current();
    }
  }, [status, model3D.anchors, hotspots]);

  useEffect(() => {
    let mounted = true;
    let pollTimer: number | undefined;
    let progressTimer: number | undefined;

    setStatus('loading');
    setProgress(20);
    setErrorMsg(null);
    setProjectedPins([]);

    progressTimer = window.setInterval(() => {
      setProgress((prev) => (prev < 86 ? prev + 6 : prev));
    }, 300);

    (async () => {
      try {
        const Sketchfab = await loadSketchfabViewerSdk();
        if (!mounted || !iframeRef.current) return;

        const isMobile = window.innerWidth < 768;
        const hwCores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
        const isWeakDevice = isMobile && hwCores <= 4;

        const client = new Sketchfab('1.12.1', iframeRef.current);
        const embedParams = resolveSketchfabEmbedParams({
          isMobile,
          isWeakDevice,
          reducedMotion: isReducedMotion,
        });

        client.init(model3D.sketchfabUid, {
          ...embedParams,
          success: (api) => {
            if (!mounted) return;
            apiRef.current = api;
            api.start();

            api.addEventListener('viewerready', () => {
              if (!mounted) return;
              if (progressTimer) window.clearInterval(progressTimer);
              setProgress(100);
              setStatus('ready');

              // Capture true viewer environment so lighting presets stay calibrated
              if (typeof api.getEnvironment === 'function') {
                api.getEnvironment((err, env) => {
                  if (!err && env) {
                    baseEnvRef.current = { ...env };
                  }
                });
              }

              // Capture initial camera and align with model scale
              api.getCameraLookAt((err, cam) => {
                if (!err && cam?.position && cam?.target) {
                  const target: Vec3 = [cam.target[0], cam.target[1], cam.target[2]];
                  const eye: Vec3 = [cam.position[0], cam.position[1], cam.position[2]];
                  defaultCameraRef.current = { eye, target };
                  modelCenterRef.current = target;
                  if (isCalibrationRef.current) {
                    const rounded = {
                      eye: eye.map((n) => +n.toFixed(3)) as Vec3,
                      target: target.map((n) => +n.toFixed(3)) as Vec3,
                    };
                    setCameraDebug(rounded);
                    onCameraSampleRef.current?.(rounded);
                  }
                }
                syncHotspotsRef.current();
              });

              if (isWeakDevice && typeof api.setPostProcessing === 'function') {
                api.setPostProcessing({ enable: false });
              }

              if (typeof api.setCameraEasing === 'function') {
                api.setCameraEasing(isReducedMotion ? 'easeLinear' : 'easeOutQuad');
              }

              // Refresh projected pins smoothly without high-frequency React churn
              pollTimer = window.setInterval(() => {
                if (mounted) syncHotspotsRef.current();
              }, 160);
            });

            api.addEventListener('cameraStop', () => {
              if (mounted) syncHotspotsRef.current();
            });

            api.addEventListener('click', (rawInfo: unknown) => {
              const info = rawInfo as SketchfabClickEvent | undefined;
              if (
                !mounted ||
                !isCalibrationRef.current ||
                !activeCalibrateRef.current ||
                !info?.position3D
              ) {
                return;
              }
              const pos: Vec3 = [
                +info.position3D[0].toFixed(3),
                +info.position3D[1].toFixed(3),
                +info.position3D[2].toFixed(3),
              ];
              const norm: Vec3 | undefined = info.normal
                ? [
                    +info.normal[0].toFixed(3),
                    +info.normal[1].toFixed(3),
                    +info.normal[2].toFixed(3),
                  ]
                : undefined;
              onUpdateHotspot3DRef.current?.(activeCalibrateRef.current, pos, norm);
            });
          },
          error: (reason?: unknown) => {
            if (!mounted) return;
            if (progressTimer) window.clearInterval(progressTimer);
            setStatus('error');
            const detail = typeof reason === 'string' && reason.trim() ? ` (${reason.trim()})` : '';
            setErrorMsg(
              `The embedded Sketchfab 3D player could not initialize hardware WebGL in this browser${detail}. You can open the model directly on Sketchfab, switch back to the verified photo, or preview a local .glb file.`
            );
          },
        });
      } catch (err) {
        if (!mounted) return;
        if (progressTimer) window.clearInterval(progressTimer);
        setStatus('error');
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load 3D showcase.');
      }
    })();

    const iframeEl = iframeRef.current;
    return () => {
      mounted = false;
      if (pollTimer) window.clearInterval(pollTimer);
      if (progressTimer) window.clearInterval(progressTimer);
      try {
        apiRef.current?.stop?.();
      } catch {
        // Ignore teardown noise
      }
      apiRef.current = null;
      if (iframeEl) {
        iframeEl.src = 'about:blank';
      }
    };
  }, [carName, model3D.sketchfabUid, isReducedMotion]);

  // Accessible Arrow Key orbit support while rotation is active
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (status !== 'ready' || !canRotateRef.current || !apiRef.current) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

      e.preventDefault();
      const api = apiRef.current;
      api.getCameraLookAt((err, cam) => {
        if (err || !cam?.position || !cam?.target) return;
        const delta = e.key === 'ArrowLeft' ? 0.16 : -0.16;
        const nextEye = computeCameraOrbitStep({
          eye: cam.position,
          target: cam.target,
          yawDeltaRad: delta,
          upAxis: model3D.upAxis,
        });
        api.setCameraLookAt(nextEye, cam.target, isReducedMotion ? 0 : 0.2, () => {
          syncHotspots();
        });
      });
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, model3D.upAxis, isReducedMotion, syncHotspots]);

  const handleZoom = (factor: number) => {
    const api = apiRef.current;
    if (!api) return;
    api.getCameraLookAt((err, cam) => {
      if (err || !cam?.position || !cam?.target) return;
      const nextEye = computeCameraZoom({
        eye: cam.position,
        target: cam.target,
        factor,
        minDistance: model3D.minDistance,
        maxDistance: model3D.maxDistance,
        upAxis: model3D.upAxis,
        minElevation: model3D.minElevation,
      });
      api.setCameraLookAt(nextEye, cam.target, isReducedMotion ? 0 : 0.28, () => {
        syncHotspots();
      });
    });
  };

  const handleResetView = () => {
    const api = apiRef.current;
    if (!api) return;
    const def = defaultCameraRef.current;
    api.setCameraLookAt(def.eye, def.target, isReducedMotion ? 0 : 0.45, () => {
      syncHotspots();
    });
  };

  const handleFocusHotspot = (hs: CarHotspot, openModal = true) => {
    const api = apiRef.current;
    const anchor = model3D.anchors[hs.id];
    if (api && anchor) {
      const target = anchor.cameraTarget || modelCenterRef.current;
      const eye = anchor.cameraEye;
      if (eye) {
        api.setCameraLookAt(eye, target, isReducedMotion ? 0 : 0.55, () => syncHotspots());
      } else {
        // Compute a smooth 3/4 view angle looking toward the selected anchor from outside the body
        const outward = anchor.normal || [
          anchor.position[0] - modelCenterRef.current[0],
          anchor.position[1] - modelCenterRef.current[1],
          anchor.position[2] - modelCenterRef.current[2],
        ];
        const mag = Math.hypot(outward[0], outward[1], outward[2]) || 1;
        const dist = 3.2;
        const nextEye: Vec3 = [
          modelCenterRef.current[0] + (outward[0] / mag) * dist,
          modelCenterRef.current[1] + (outward[1] / mag) * dist + (model3D.upAxis === 'y' ? 0.65 : 0),
          modelCenterRef.current[2] + (outward[2] / mag) * dist + (model3D.upAxis === 'z' ? 0.65 : 0),
        ];
        api.setCameraLookAt(nextEye, anchor.position, isReducedMotion ? 0 : 0.55, () => syncHotspots());
      }
    }
    if (openModal) {
      onSelectHotspot(hs);
    }
  };

  const handleChangeLighting = (mood: LightingMood) => {
    setLightingMood(mood);
    const api = apiRef.current;
    if (!api || typeof api.setEnvironment !== 'function') return;

    const base = baseEnvRef.current || {};
    const baseExposure = typeof base.exposure === 'number' ? base.exposure : 1;
    const baseLight = typeof base.lightIntensity === 'number' ? base.lightIntensity : 1;
    const baseRotation = typeof base.rotation === 'number' ? base.rotation : 0;

    const overrides: Record<LightingMood, Partial<SketchfabEnvironment>> = {
      studio: { exposure: baseExposure, lightIntensity: baseLight, rotation: baseRotation },
      bright: {
        exposure: Math.min(2.2, +(baseExposure * 1.35).toFixed(2)),
        lightIntensity: Math.min(2.4, +(baseLight * 1.3).toFixed(2)),
        rotation: baseRotation + 0.5,
      },
      warm: {
        exposure: Math.min(1.9, +(baseExposure * 1.12).toFixed(2)),
        lightIntensity: Math.min(2.0, +(baseLight * 1.15).toFixed(2)),
        rotation: baseRotation + 2.1,
      },
    };

    api.setEnvironment({ ...base, ...overrides[mood] });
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
    <div
      className="relative w-full h-full flex flex-col bg-neutral-950 overflow-hidden rounded-3xl border border-neutral-800 shadow-2xl"
      data-testid="sketchfab-showroom"
      data-status={status}
      data-rotate-locked={!canRotateCar ? 'true' : 'false'}
    >
      {/* Main 3D Stage */}
      <div ref={stageRef} className="relative flex-1 min-h-0 w-full overflow-hidden bg-neutral-950">
        <iframe
          ref={iframeRef}
          title={`${carName} Interactive 3D Model`}
          allow="autoplay; fullscreen; xr-spatial-tracking"
          loading="eager"
          className="w-full h-full border-0 block"
        />

        {/* Scroll-Protection Shield (tapping inside unlocks 360° drag/swipe; prevents scroll hijacking) */}
        {status === 'ready' && !canRotateCar && (
          <button
            type="button"
            onClick={() => setCanRotateCar(true)}
            aria-label={`Unlock 360 degree rotation for ${carName}`}
            className="absolute inset-0 z-10 w-full h-full bg-transparent cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <span className="sr-only">Tap to rotate 3D car</span>
          </button>
        )}

        {/* Loading Backdrop + Progress */}
        {status === 'loading' && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 bg-neutral-950 space-y-4">
            {model3D.previewImageUrl && (
              <img
                src={model3D.previewImageUrl}
                alt={`${carName} 3D preview`}
                className="w-44 h-24 object-cover rounded-xl border border-neutral-800 opacity-75"
              />
            )}
            <div className="w-52 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-red-600 transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs font-mono text-neutral-300">
              Loading {carName} 3D Model ({progress}%)
            </span>
          </div>
        )}

        {/* Error / Hardware WebGL Fallback */}
        {status === 'error' && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-3.5 sm:p-6 text-center bg-neutral-950 space-y-2.5 sm:space-y-3.5 overflow-y-auto">
            {model3D.previewImageUrl && (
              <img
                src={model3D.previewImageUrl}
                alt={`${carName} 3D preview`}
                className="w-40 aspect-video h-auto object-cover rounded-xl border border-neutral-800 opacity-90 hidden sm:block"
              />
            )}
            <div className="space-y-1.5 max-w-md">
              <h3 className="text-sm sm:text-base font-bold text-white">{carName} 3D Embed Unavailable</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                {errorMsg || 'The 3D viewer could not initialize on this device. Open the model directly on Sketchfab, switch back to the verified photo, or load a local .glb file.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <a
                href={model3D.modelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open on Sketchfab</span>
              </a>
              <button
                type="button"
                onClick={onBackToPhoto}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>View Verified Photo</span>
              </button>
              {onRequestLocalUpload && (
                <button
                  type="button"
                  onClick={onRequestLocalUpload}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 rounded-xl text-xs font-semibold transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Load Local .glb</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Projected 3D Hotspots (44px accessible touch target around 28-32px pin badge) */}
        {status === 'ready' && showIcons && projectionSupported &&
          projectedPins.map((pin) => {
            if (!pin.visible) return null;
            const hs = hotspots.find((h) => h.id === pin.id);
            if (!hs) return null;
            return (
              <button
                key={hs.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFocusHotspot(hs, true);
                }}
                className="absolute z-20 group/pin w-11 h-11 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full"
                style={{ left: `${pin.x}px`, top: `${pin.y}px` }}
                title={`Inspect ${hs.title}`}
                aria-label={hs.title}
              >
                <span
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-neutral-950/85 border-2 ${getHotspotBorderClass(hs.id)} shadow-xl flex items-center justify-center transition-transform group-hover/pin:scale-110 ${
                    isReducedMotion ? '' : 'animate-pulse'
                  }`}
                >
                  {getHotspotIcon(hs.id)}
                </span>
                <span className="pointer-events-none hidden group-hover/pin:block group-focus-visible/pin:block absolute bottom-full mb-1 px-2.5 py-1 rounded-lg bg-neutral-950 border border-neutral-800 text-[10px] font-mono text-white whitespace-nowrap shadow-xl">
                  {hs.title}
                </span>
              </button>
            );
          })}

        {/* Calibration Readout Pill (only visible in ?calibrate=1) */}
        {isCalibrationMode && cameraDebug && (
          <div className="absolute top-3 left-3 z-20 bg-neutral-950/95 border border-amber-500/40 rounded-xl px-3 py-1.5 text-[10px] font-mono text-amber-300">
            eye: [{cameraDebug.eye.join(', ')}] | target: [{cameraDebug.target.join(', ')}]
          </div>
        )}

        {/* Top-Right Lighting & Orbit Controls (Solid surface, no backdrop-blur over WebGL) */}
        {status === 'ready' && (
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 bg-neutral-950/95 border border-neutral-800 px-2 py-1.5 rounded-xl shadow-lg">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 hidden sm:block" />
            {(['studio', 'bright', 'warm'] as LightingMood[]).map((mood) => (
              <button
                key={mood}
                type="button"
                onClick={() => handleChangeLighting(mood)}
                className={`px-2 py-1 rounded-lg text-[10px] font-mono uppercase transition-colors ${
                  lightingMood === mood
                    ? 'bg-red-600 text-white'
                    : 'text-neutral-300 hover:bg-neutral-800'
                }`}
                aria-label={`Set ${mood} studio lighting`}
              >
                {mood}
              </button>
            ))}
          </div>
        )}

        {/* Floating Bottom Controls Bar */}
        {status === 'ready' && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 sm:gap-2 bg-neutral-950/95 border border-neutral-800 px-2.5 sm:px-3 py-1.5 rounded-2xl shadow-2xl max-w-[96%] overflow-x-auto">
            <button
              type="button"
              onClick={() => setCanRotateCar((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                canRotateCar
                  ? 'bg-amber-500 text-black'
                  : 'bg-neutral-800 text-neutral-100 hover:bg-neutral-700'
              }`}
              title="Toggle 360° rotation vs scrolling the page"
            >
              {canRotateCar ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{canRotateCar ? 'Rotating 360°' : 'Rotate Car'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleZoom(0.84)}
              className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl"
              title="Zoom In"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => handleZoom(1.18)}
              className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl"
              title="Zoom Out"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleResetView}
              className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl"
              title="Reset 3D Camera"
              aria-label="Reset 3D Camera"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onBackToPhoto}
              className="px-3 py-1.5 min-h-[36px] bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold whitespace-nowrap"
            >
              Close 3D
            </button>
          </div>
        )}
      </div>

      {/* Part Quick-Focus Buttons + Creator & Licence Attribution Bar */}
      <div className="bg-neutral-950 border-t border-neutral-800 px-3 sm:px-4 py-2.5 flex flex-col gap-2">
        {showIcons && status === 'ready' && (
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {hotspots.map((hs) => (
              <button
                key={hs.id}
                type="button"
                onClick={() => handleFocusHotspot(hs, true)}
                className={`px-2.5 py-1 min-h-[32px] bg-neutral-900 hover:bg-neutral-800 border ${getHotspotBorderClass(hs.id)}/60 rounded-lg text-[11px] font-medium text-neutral-200 flex items-center gap-1.5 transition-colors`}
              >
                {getHotspotIcon(hs.id)}
                <span>{hs.title.split('&')[0].trim()}</span>
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-[11px] text-neutral-400 font-mono">
          <span>
            3D Model:{' '}
            <a
              href={model3D.modelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-200 hover:text-white underline"
            >
              {model3D.title}
            </a>{' '}
            by{' '}
            <a
              href={model3D.authorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-red-400 hover:text-red-300 underline"
            >
              {model3D.author}
            </a>{' '}
            ({model3D.license})
          </span>
          <a
            href={model3D.modelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-neutral-300 hover:text-white"
          >
            <span>Sketchfab Source</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
