import { useState, useEffect, useRef } from 'react';
import { CarData, CarHotspot } from '../data/cars';
import { ChevronDown, ExternalLink, Info, DoorClosed, Gauge, Disc, Sun, Maximize2, Cpu, Eye, EyeOff, Box } from 'lucide-react';
import { HotspotModal } from './HotspotModal';
import { ThreeDShowroom } from './ThreeDShowroom';

interface CarSlideProps {
  car: CarData;
  index: number;
  totalCars: number;
}

export function CarSlide({ car, index, totalCars }: CarSlideProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeHotspot, setActiveHotspot] = useState<CarHotspot | null>(null);
  const [showFullSpecs, setShowFullSpecs] = useState(false);
  const [showIcons, setShowIcons] = useState(true);
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (!showFullSpecs) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowFullSpecs(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showFullSpecs]);

  // Free 3D viewer memory automatically when scrolling away from this slide
  useEffect(() => {
    if (viewMode !== '3d' || !sectionRef.current || typeof IntersectionObserver === 'undefined') return;
    let wasVisible = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
          wasVisible = true;
          return;
        }
        if (wasVisible && entry.intersectionRatio < 0.15) {
          setViewMode('photo');
        }
      },
      { threshold: [0, 0.15, 0.5] }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [viewMode]);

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

  const getHotspotColorClass = (id: string) => {
    switch (id) {
      case 'headlights': return 'bg-neutral-900/90 border-yellow-400 shadow-yellow-500/20 text-yellow-300';
      case 'bonnet': return 'bg-neutral-900/90 border-emerald-400 shadow-emerald-500/20 text-emerald-300';
      case 'engine': return 'bg-neutral-900/90 border-red-500 shadow-red-500/20 text-red-400';
      case 'doors': return 'bg-neutral-900/90 border-blue-400 shadow-blue-500/20 text-blue-300';
      case 'wheels': return 'bg-neutral-900/90 border-orange-400 shadow-orange-500/20 text-orange-300';
      case 'cockpit': return 'bg-neutral-900/90 border-purple-400 shadow-purple-500/20 text-purple-300';
      default: return 'bg-neutral-900/90 border-white shadow-white/20 text-white';
    }
  };

  const visibleHotspots = car.hotspots.filter(h => h.isVisibleInPhoto);
  const hiddenHotspots = car.hotspots.filter(h => !h.isVisibleInPhoto);

  return (
    <section
      ref={sectionRef}
      data-car-id={car.id}
      className={`relative w-full min-h-screen lg:h-screen snap-start flex flex-col justify-between bg-gradient-to-b ${car.themeBackground} text-white overflow-x-hidden lg:overflow-hidden`}
    >
      
      {/* Background Cinematic Glow & Atmospheric Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.12)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* Top Slide Counter & Controls */}
      <div className="relative z-10 pt-20 px-4 sm:px-6 md:px-12 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] sm:text-xs font-mono uppercase tracking-widest text-red-500 font-bold block">{car.brand}</span>
          <h2 className="text-xl sm:text-2xl md:text-4xl font-black tracking-tight leading-tight">{car.name}</h2>
          <p className="text-[11px] sm:text-xs md:text-sm text-neutral-400 font-mono mt-0.5 truncate">{car.tagline}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* View Mode Toggle (Photo vs 3D Showroom — keeps verified photo until GLB approved) */}
          <div className="flex items-center bg-neutral-900/90 border border-neutral-800 rounded-xl p-1 backdrop-blur-md">
            <button
              onClick={() => setViewMode('photo')}
              className={`px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-mono whitespace-nowrap transition-all ${viewMode === 'photo' ? 'bg-red-600 text-white shadow-md' : 'text-neutral-400 hover:text-white'}`}
            >
              Photo
            </button>
            <button
              onClick={() => setViewMode('3d')}
              className={`flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-mono whitespace-nowrap transition-all ${viewMode === '3d' ? 'bg-red-600 text-white shadow-md' : 'text-neutral-400 hover:text-white'}`}
              title="3D Showroom (loads approved GLB or preview file)"
            >
              <Box className="w-3.5 h-3.5 shrink-0" />
              <span>View in 3D</span>
            </button>
          </div>

          {/* Hide/Show Icons Toggle (accessible on mobile and desktop) */}
          <button
            onClick={() => setShowIcons(!showIcons)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-700/80 rounded-xl text-[11px] sm:text-xs font-mono whitespace-nowrap backdrop-blur-md shadow-lg transition-all"
            aria-label={showIcons ? 'Hide Hotspot Icons' : 'Show Hotspot Icons'}
          >
            {showIcons ? <EyeOff className="w-3.5 h-3.5 text-red-400" /> : <Eye className="w-3.5 h-3.5 text-green-400" />}
            <span className="hidden sm:inline">{showIcons ? 'Hide Icons' : 'Show Icons'}</span>
          </button>

          <div className="bg-neutral-950/90 border border-neutral-800 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-mono font-bold text-neutral-400 whitespace-nowrap">
            {index + 1} / {totalCars}
          </div>
        </div>
      </div>

      {/* Center Viewer Container (Photo or 3D Model) */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-4 md:px-12 my-auto space-y-2.5 sm:space-y-3 min-h-0">
        
        {/* Color Key Legend Bar */}
        {showIcons && (
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-neutral-950/85 border border-neutral-800/80 px-3 sm:px-4 py-1.5 rounded-2xl text-[10px] font-mono text-neutral-300 shadow-lg">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400" /> Headlights</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Bonnet</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Engine</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-400" /> Doors</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-400" /> Wheels</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-400" /> Cockpit</span>
          </div>
        )}

        {viewMode === '3d' ? (
          <div className="relative w-full max-w-5xl h-[44vh] sm:h-[52vh] min-h-[290px] rounded-3xl overflow-hidden bg-neutral-950 border border-neutral-800 shadow-2xl shadow-black">
            <ThreeDShowroom
              carId={car.id}
              carName={car.name}
              model3D={car.model3D}
              hotspots={car.hotspots}
              showIcons={showIcons}
              onSelectHotspot={(hs) => setActiveHotspot(hs)}
              onBackToPhoto={() => setViewMode('photo')}
            />
          </div>
        ) : (
          <div className="relative inline-flex items-center justify-center max-w-5xl max-h-[52vh] rounded-3xl overflow-hidden bg-neutral-950 border border-neutral-800 shadow-2xl shadow-black">
            <img
              src={car.photo.url}
              alt={car.name}
              className="block max-w-full max-h-[52vh] w-auto h-auto object-contain select-none"
            />

            {/* Interactive Hotspots (44px touch target around crisp 28-32px dark-glass icon dot) */}
            {showIcons && visibleHotspots.map((hs) => (
              <button
                key={hs.id}
                onClick={() => setActiveHotspot(hs)}
                className="absolute z-30 group/hs w-11 h-11 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full focus:outline-none focus:ring-4 focus:ring-white/50"
                style={{ left: `${hs.coordinates.x}%`, top: `${hs.coordinates.y}%` }}
                title={`Inspect ${hs.title}`}
                aria-label={hs.title}
              >
                <span
                  className={`w-7 h-7 md:w-8 md:h-8 rounded-full border-2 shadow-xl flex items-center justify-center transition-transform group-hover/hs:scale-125 ${getHotspotColorClass(hs.id)} ${
                    reducedMotion ? '' : 'animate-pulse'
                  }`}
                >
                  {getHotspotIcon(hs.id)}
                </span>
                {/* Tooltip on hover / tap */}
                <div className="absolute bottom-full mb-1 hidden group-hover/hs:flex group-focus-visible/hs:flex flex-col items-center pointer-events-none whitespace-nowrap z-40">
                  <span className="bg-neutral-950 text-white text-[11px] font-mono px-3 py-1 rounded-lg border border-neutral-800 shadow-2xl">
                    {hs.title}
                  </span>
                  <div className="w-2 h-2 bg-neutral-950 border-r border-b border-neutral-800 rotate-45 -mt-1" />
                </div>
              </button>
            ))}

            {/* Photo Attribution Footer inside image card */}
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] md:text-[11px] text-neutral-300 bg-black/80 px-3 py-1.5 rounded-xl border border-white/10">
              <span>Photo by {car.photo.photographer} ({car.photo.license})</span>
              <a
                href={car.photo.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-red-400 hover:text-red-300 flex items-center gap-1 underline font-mono"
              >
                Wikimedia Source <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}

        {/* Labelled buttons below photo for any parts not visible in the current photo angle */}
        {showIcons && viewMode === 'photo' && hiddenHotspots.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-[11px] font-mono text-neutral-400">Additional Features:</span>
            {hiddenHotspots.map(hs => (
              <button
                key={hs.id}
                onClick={() => setActiveHotspot(hs)}
                className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-xs text-neutral-200 font-medium flex items-center gap-1.5 shadow-md transition-all"
              >
                {getHotspotIcon(hs.id)}
                <span>{hs.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Quick Specs & Scroll Hint */}
      <div className="relative z-10 px-4 sm:px-6 md:px-12 pb-20 md:pb-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4 bg-neutral-950/90 border border-neutral-800 p-3 sm:p-4 rounded-2xl backdrop-blur-xl">
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full md:w-auto flex-1 text-center md:text-left">
            <div>
              <span className="text-[10px] text-neutral-400 font-mono block">TOP SPEED</span>
              <span className="text-xs md:text-sm font-bold font-mono text-white">{car.topSpeed}</span>
            </div>
            <div>
              <span className="text-[10px] text-neutral-400 font-mono block">0-100 KM/H</span>
              <span className="text-xs md:text-sm font-bold font-mono text-white">{car.acceleration}</span>
            </div>
            <div>
              <span className="text-[10px] text-neutral-400 font-mono block">POWER</span>
              <span className="text-xs md:text-sm font-bold font-mono text-red-400">{car.power}</span>
            </div>
            <div>
              <span className="text-[10px] text-neutral-400 font-mono block">WEIGHT</span>
              <span className="text-xs md:text-sm font-bold font-mono text-white">{car.weight}</span>
            </div>
          </div>

          <button
            onClick={() => setShowFullSpecs(true)}
            className="w-full md:w-auto px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl shadow-lg transition-all"
          >
            Explore Hotspots & Specs
          </button>
        </div>

        {/* Scroll Hint */}
        <div className="flex items-center justify-center gap-2 mt-3 text-[10px] uppercase font-mono text-neutral-400">
          <span>Scroll or Use Arrow Keys</span>
          <ChevronDown className={`w-3.5 h-3.5 text-red-500 ${reducedMotion ? '' : 'animate-bounce'}`} />
        </div>
      </div>

      {/* Hotspot Modal */}
      <HotspotModal
        hotspot={activeHotspot}
        carName={car.name}
        onClose={() => setActiveHotspot(null)}
      />

      {/* Full Specs Modal */}
      {showFullSpecs && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn"
          onClick={() => setShowFullSpecs(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${car.name} Specifications`}
        >
          <div 
            className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-neutral-900 border border-neutral-800 rounded-3xl p-6 md:p-8 text-white space-y-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start border-b border-neutral-800 pb-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-red-400 font-mono">{car.brand}</span>
                <h3 className="text-2xl font-bold">{car.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowFullSpecs(false)}
                aria-label="Close specifications"
                className="p-2 bg-neutral-800 rounded-xl hover:bg-neutral-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1">Engine Powertrain</h4>
                <p className="text-base font-bold text-white">{car.engine}</p>
              </div>
              <div>
                <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1">Drivetrain</h4>
                <p className="text-sm text-neutral-200">{car.drivetrain}</p>
              </div>
              <div>
                <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1">Heritage &amp; History</h4>
                <p className="text-sm text-neutral-300 leading-relaxed">{car.history}</p>
              </div>
              <div>
                <h4 className="text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">Fun Facts</h4>
                <ul className="space-y-2">
                  {car.funFacts.map((fact, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-neutral-300">
                      <span className="text-red-500 font-bold">•</span>
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-neutral-800">
              <button
                type="button"
                onClick={() => setShowFullSpecs(false)}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl shadow-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
