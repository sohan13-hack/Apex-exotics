import { useState, useRef, MouseEvent, TouchEvent } from 'react';
import { CARS, CarData, CarHotspot } from '../data/cars';
import { ThreeDShowroom } from './ThreeDShowroom';
import { Vec3 } from '../utils/hotspot3d';
import { Copy, Check, ArrowLeft, Box, Image as ImageIcon } from 'lucide-react';

export function CalibrationMode() {
  const [carsData, setCarsData] = useState<CarData[]>(CARS);
  const [selectedCarId, setSelectedCarId] = useState<string>(CARS[0].id);
  const [activeHotspotId, setActiveHotspotId] = useState<CarHotspot['id']>('headlights');
  const [mode, setMode] = useState<'photo' | '3d'>('photo');
  const [liveCamera, setLiveCamera] = useState<{ eye: Vec3; target: Vec3 } | null>(null);
  const [copied, setCopied] = useState(false);
  const imageRef = useRef<HTMLDivElement>(null);

  const currentCar = carsData.find((c) => c.id === selectedCarId) || carsData[0];
  const activeHotspot =
    currentCar.hotspots.find((h) => h.id === activeHotspotId) || currentCar.hotspots[0];
  const active3DAnchor = currentCar.model3D?.anchors?.[activeHotspotId];

  const handlePointerMove = (e: MouseEvent<HTMLDivElement> | TouchEvent<HTMLDivElement>) => {
    if (!imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    let clientX: number;
    let clientY: number;
    if ('touches' in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as MouseEvent).clientX;
      clientY = (e as MouseEvent).clientY;
    }

    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));

    setCarsData((prev) =>
      prev.map((car) => {
        if (car.id !== selectedCarId) return car;
        return {
          ...car,
          hotspots: car.hotspots.map((hs) => {
            if (hs.id !== activeHotspotId) return hs;
            return {
              ...hs,
              coordinates: { x: parseFloat(x.toFixed(1)), y: parseFloat(y.toFixed(1)) },
            };
          }),
        };
      })
    );
  };

  const handleUpdateAnchor3D = (hotspotId: string, axisIdx: 0 | 1 | 2, value: number) => {
    if (!Number.isFinite(value)) return;
    setCarsData((prev) =>
      prev.map((car) => {
        if (car.id !== selectedCarId || !car.model3D) return car;
        const prevAnchor = car.model3D.anchors[hotspotId as CarHotspot['id']] || {
          position: [0, 0.5, 0] as Vec3,
        };
        const nextPos: Vec3 = [...prevAnchor.position] as Vec3;
        nextPos[axisIdx] = +value.toFixed(3);
        return {
          ...car,
          model3D: {
            ...car.model3D,
            anchors: {
              ...car.model3D.anchors,
              [hotspotId]: { ...prevAnchor, position: nextPos },
            },
          },
        };
      })
    );
  };

  const handleCaptureCameraForHotspot = () => {
    if (!liveCamera) return;
    setCarsData((prev) =>
      prev.map((car) => {
        if (car.id !== selectedCarId || !car.model3D) return car;
        const prevAnchor = car.model3D.anchors[activeHotspotId] || {
          position: [...liveCamera.target] as Vec3,
        };
        return {
          ...car,
          model3D: {
            ...car.model3D,
            anchors: {
              ...car.model3D.anchors,
              [activeHotspotId]: {
                ...prevAnchor,
                cameraEye: liveCamera.eye,
                cameraTarget: liveCamera.target,
              },
            },
          },
        };
      })
    );
  };

  const handleCopyCode = async () => {
    const codeString = JSON.stringify(carsData, null, 2);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(codeString);
      } else {
        const ta = document.createElement('textarea');
        ta.value = codeString;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-6 md:p-12 space-y-8">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 border-b border-neutral-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono uppercase tracking-widest mb-2">
            Calibration Mode Active (?calibrate=1)
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Hotspot Coordinate Calibrator</h1>
          <p className="text-neutral-400 text-sm">
            Tune 2D photo coordinates or 3D world anchors &amp; inspection camera presets, then export JSON.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setMode('photo')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono ${
                mode === 'photo' ? 'bg-red-600 text-white' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>2D Photo</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('3d')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono ${
                mode === '3d' ? 'bg-red-600 text-white' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Anchors</span>
            </button>
          </div>

          <a
            href={window.location.pathname}
            className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Exit Calibrator</span>
          </a>
          <button
            type="button"
            onClick={handleCopyCode}
            className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg transition-all"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied JSON!' : 'Copy All Coordinates JSON'}</span>
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls Sidebar */}
        <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl space-y-6">
          <div>
            <label htmlFor="calibrate-car-select" className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
              Select Car
            </label>
            <select
              id="calibrate-car-select"
              value={selectedCarId}
              onChange={(e) => setSelectedCarId(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-white font-semibold text-sm focus:outline-none focus:border-red-500"
            >
              {carsData.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.brand} - {c.name} {c.model3D ? '✓ 3D' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
              Select Hotspot Part to Calibrate
            </label>
            <div className="grid grid-cols-2 gap-2">
              {currentCar.hotspots.map((hs) => (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => setActiveHotspotId(hs.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold text-left transition-all ${
                    activeHotspotId === hs.id
                      ? 'bg-red-600 text-white shadow-lg shadow-red-600/40'
                      : 'bg-neutral-950 text-neutral-300 hover:bg-neutral-800 border border-neutral-800'
                  }`}
                >
                  {hs.title}
                </button>
              ))}
            </div>
          </div>

          {mode === 'photo' ? (
            <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-2xl space-y-2">
              <span className="text-xs font-mono text-neutral-400 block">
                Active 2D Photo Coordinates:
              </span>
              <div className="font-mono text-red-400 font-bold text-lg">
                X: {activeHotspot.coordinates.x}% | Y: {activeHotspot.coordinates.y}%
              </div>
              <p className="text-[11px] text-neutral-500">
                Click or drag on the photo preview to update this marker.
              </p>
            </div>
          ) : (
            <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-2xl space-y-3">
              <span className="text-xs font-mono text-neutral-400 block">
                Active 3D World Anchor (X, Y, Z):
              </span>
              {active3DAnchor ? (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    {(['X', 'Y', 'Z'] as const).map((label, idx) => (
                      <label key={label} className="text-[11px] font-mono text-neutral-400 space-y-1">
                        <span>{label}</span>
                        <input
                          type="number"
                          step="0.05"
                          value={active3DAnchor.position[idx as 0 | 1 | 2]}
                          onChange={(e) =>
                            handleUpdateAnchor3D(activeHotspotId, idx as 0 | 1 | 2, Number(e.target.value))
                          }
                          className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-2 py-1 text-white text-xs"
                        />
                      </label>
                    ))}
                  </div>
                  {liveCamera && (
                    <button
                      type="button"
                      onClick={handleCaptureCameraForHotspot}
                      className="w-full py-2 px-3 bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs rounded-xl transition-colors"
                    >
                      Save Current Camera View to {activeHotspotId}
                    </button>
                  )}
                </>
              ) : (
                <p className="text-xs text-neutral-400">
                  No Sketchfab 3D embed configured for this car yet. Load a local .glb file or select a 3D-ready car.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Preview Stage */}
        <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 p-6 rounded-3xl flex flex-col items-center justify-center">
          {mode === 'photo' ? (
            <>
              <div
                ref={imageRef}
                onClick={handlePointerMove}
                onMouseMove={(e) => {
                  if (e.buttons === 1) handlePointerMove(e);
                }}
                onTouchStart={handlePointerMove}
                onTouchMove={handlePointerMove}
                className="relative inline-flex items-center justify-center max-w-full max-h-[62vh] rounded-2xl overflow-hidden bg-neutral-950 border border-neutral-800 cursor-crosshair shadow-2xl touch-none"
              >
                <img
                  src={currentCar.photo.url}
                  alt={currentCar.name}
                  className="block max-w-full max-h-[62vh] w-auto h-auto object-contain select-none pointer-events-none"
                />

                {currentCar.hotspots.map((hs) => {
                  const isActive = hs.id === activeHotspotId;
                  return (
                    <div
                      key={hs.id}
                      className={`absolute z-20 flex items-center justify-center w-9 h-9 rounded-full -translate-x-1/2 -translate-y-1/2 transition-all shadow-xl ${
                        isActive
                          ? 'bg-amber-500 text-black scale-125 ring-4 ring-amber-500/50'
                          : 'bg-red-600 text-white opacity-80'
                      }`}
                      style={{ left: `${hs.coordinates.x}%`, top: `${hs.coordinates.y}%` }}
                    >
                      <span className="text-xs font-bold font-mono">{hs.id[0].toUpperCase()}</span>
                    </div>
                  );
                })}
              </div>
              <span className="text-xs font-mono text-neutral-400 mt-4">
                Tip: Click or drag on the car image to precisely position the active marker.
              </span>
            </>
          ) : (
            <div className="w-full h-[58vh] min-h-[360px]">
              <ThreeDShowroom
                carId={currentCar.id}
                carName={currentCar.name}
                model3D={currentCar.model3D}
                hotspots={currentCar.hotspots}
                showIcons={true}
                isCalibrationMode={true}
                activeCalibrateHotspotId={activeHotspotId}
                onCameraSample={setLiveCamera}
                onUpdateHotspot3D={(hsId, coords, normal) => {
                  setCarsData((prev) =>
                    prev.map((car) => {
                      if (car.id !== selectedCarId || !car.model3D) return car;
                      return {
                        ...car,
                        model3D: {
                          ...car.model3D,
                          anchors: {
                            ...car.model3D.anchors,
                            [hsId]: {
                              ...(car.model3D.anchors[hsId as CarHotspot['id']] || {}),
                              position: coords,
                              ...(normal ? { normal } : {}),
                            },
                          },
                        },
                      };
                    })
                  );
                }}
                onSelectHotspot={(hs) => setActiveHotspotId(hs.id)}
                onBackToPhoto={() => setMode('photo')}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

