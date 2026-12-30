import { useState } from 'react';
import { CARS } from '../data/cars';
import { ExternalLink, Copy, Check, ArrowRight, Compass, Keyboard, Sliders, Volume2, Box, Sparkles } from 'lucide-react';

interface ReadmeViewProps {
  onSelectCar: (carId: string, index: number) => void;
  onNavigateTab: (tab: 'home' | 'cars' | 'compare' | 'specs' | 'readme') => void;
}

const LIVE_URL = 'https://apex-exotics.sohanjana2013.workers.dev';

export function ReadmeView({ onSelectCar, onNavigateTab }: ReadmeViewProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(LIVE_URL);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = LIVE_URL;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white pt-28 pb-24 md:pb-20 px-4 md:px-8">
      <div className="max-w-7xl mx-auto space-y-12">

        {/* Editorial Header + Live Deployment Card */}
        <section className="space-y-6 border-b border-neutral-800 pb-10">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-neutral-400">
            <span className="text-red-400 font-semibold">Project Documentation</span>
            <span aria-hidden="true">·</span>
            <span>{CARS.length} Hypercars</span>
            <span aria-hidden="true">·</span>
            <span>2D Hotspots &amp; 3D Showrooms</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-balance">
                APEX EXOTICS Readme
              </h1>
              <p className="text-neutral-300 text-sm md:text-base leading-relaxed">
                An interactive automotive showcase exploring 11 benchmark supercars and hypercars through calibrated engineering hotspots, embedded 3D models, synthesized engine audio, and side-by-side performance telemetry.
              </p>
            </div>

            <div className="bg-neutral-900/70 border border-neutral-800 rounded-2xl p-4 sm:p-5 flex flex-col gap-3 lg:min-w-[360px]">
              <span className="text-xs font-mono text-neutral-400">Live Deployment</span>
              <a
                href={LIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-mono font-semibold text-red-400 hover:text-red-300 flex items-center gap-2 break-all underline underline-offset-4"
              >
                <span>{LIVE_URL}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
              <div className="flex items-center gap-2 pt-1">
                <a
                  href={LIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Visit Live Site</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedUrl ? 'Copied' : 'Copy Link'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Feature Guide */}
        <section className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl md:text-2xl font-bold tracking-tight">01. Experience Guide</h2>
            <p className="text-sm text-neutral-400">
              How every showcase mode and interactive control works across desktop and mobile.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Compass className="w-4 h-4 text-red-400 shrink-0" />
                <h3>Engineering Hotspots</h3>
              </div>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                Color-coded markers sit directly on visible headlights, bonnets, doors, wheels, and cockpits. Hidden parts appear below the photo as buttons, and the Hide Icons control reveals the clean photograph.
              </p>
            </div>

            <div className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Box className="w-4 h-4 text-red-400 shrink-0" />
                <h3>3D Interactive Showrooms</h3>
              </div>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                Switch any hypercar to View in 3D to orbit 360 degrees, zoom, inspect rotating part pins, or jump to preset angles. Models load on demand and free resources when scrolling away.
              </p>
            </div>

            <div className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Volume2 className="w-4 h-4 text-red-400 shrink-0" />
                <h3>Exhaust Audio Synthesizer</h3>
              </div>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                Toggle the sound button in the top bar to hear Web Audio engine notes tuned to V6, V8, Flat-6, V12, and W16 powertrains, complete with an interactive Rev control.
              </p>
            </div>

            <div className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Sparkles className="w-4 h-4 text-red-400 shrink-0" />
                <h3>Compare &amp; Archives</h3>
              </div>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                Use Compare for head-to-head matchups of top speed, acceleration, horsepower, and dry weight, or search the Specs archive for full heritage and factory data.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateTab('compare')}
                  className="text-xs font-semibold text-red-400 hover:text-red-300 flex items-center gap-1 whitespace-nowrap"
                >
                  <span>Open Compare</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('specs')}
                  className="text-xs font-semibold text-neutral-300 hover:text-white flex items-center gap-1 whitespace-nowrap"
                >
                  <span>Open Specs</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Sliders className="w-4 h-4 text-red-400 shrink-0" />
                <h3>Hotspot Calibration Tool</h3>
              </div>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                Append <code className="font-mono text-neutral-100">?calibrate=1</code> to fine-tune 2D photo coordinates or 3D anchor vectors visually and export updated JSON.
              </p>
              <a
                href="/?calibrate=1"
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-400 hover:text-red-300 pt-1 whitespace-nowrap"
              >
                <span>Launch Calibrator</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Keyboard className="w-4 h-4 text-red-400 shrink-0" />
                <h3>Keyboard &amp; Navigation</h3>
              </div>
              <ul className="text-xs sm:text-sm text-neutral-300 space-y-1.5 font-mono">
                <li>Up / Down Arrows: Previous or next car</li>
                <li>Left / Right Arrows: Orbit active 3D view</li>
                <li>Escape: Close open detail modals</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Vehicle Lineup & Verified Attributions Table */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-1">
              <h2 className="text-xl md:text-2xl font-bold tracking-tight">02. Featured Lineup &amp; Credits</h2>
              <p className="text-sm text-neutral-400">
                All 11 vehicles with verified Wikimedia Commons photography and Sketchfab 3D model attributions.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto bg-neutral-900/40 border border-neutral-800 rounded-2xl">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-800 text-neutral-400 font-mono text-xs">
                  <th className="py-3.5 px-4 font-semibold">#</th>
                  <th className="py-3.5 px-4 font-semibold">Vehicle</th>
                  <th className="py-3.5 px-4 font-semibold">Power</th>
                  <th className="py-3.5 px-4 font-semibold">Top Speed</th>
                  <th className="py-3.5 px-4 font-semibold">Photo License</th>
                  <th className="py-3.5 px-4 font-semibold">3D Model Author</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/80">
                {CARS.map((car, index) => (
                  <tr key={car.id} className="hover:bg-neutral-900/70 transition-colors">
                    <td className="py-3 px-4 font-mono tabular-nums text-neutral-400">
                      {String(index + 1).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-4 font-semibold text-white">
                      <button
                        type="button"
                        onClick={() => onSelectCar(car.id, index)}
                        className="text-left hover:text-red-400 transition-colors"
                      >
                        {car.name}
                      </button>
                      <span className="block text-xs font-normal text-neutral-400 font-mono tabular-nums">
                        {car.year} · {car.price}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-red-400">
                      {car.power}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-neutral-200">
                      {car.topSpeed}
                    </td>
                    <td className="py-3 px-4 text-xs text-neutral-300">
                      <a
                        href={car.photo.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-red-400 underline underline-offset-2"
                      >
                        {car.photo.photographer} ({car.photo.license})
                      </a>
                    </td>
                    <td className="py-3 px-4 text-xs text-neutral-300">
                      {car.model3D ? (
                        <a
                          href={car.model3D.modelUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-red-400 underline underline-offset-2"
                        >
                          {car.model3D.author} ({car.model3D.license})
                        </a>
                      ) : (
                        <span className="text-neutral-500">Photo only</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </div>
  );
}
