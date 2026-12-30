import { useEffect } from 'react';
import { X, ShieldCheck, Cpu, DoorClosed, Gauge, Disc } from 'lucide-react';
import { CarHotspot } from '../data/cars';

interface HotspotModalProps {
  hotspot: CarHotspot | null;
  carName: string;
  onClose: () => void;
}

export function HotspotModal({ hotspot, carName, onClose }: HotspotModalProps) {
  useEffect(() => {
    if (!hotspot) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hotspot, onClose]);

  if (!hotspot) return null;

  const getIcon = (id: string) => {
    switch (id) {
      case 'doors': return <DoorClosed className="w-6 h-6 text-red-500" />;
      case 'engine': return <Cpu className="w-6 h-6 text-red-500" />;
      case 'cockpit': return <Gauge className="w-6 h-6 text-red-500" />;
      case 'wheels': return <Disc className="w-6 h-6 text-red-500" />;
      default: return <ShieldCheck className="w-6 h-6 text-red-500" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${carName} ${hotspot.title}`}
    >
      <div
        className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-neutral-900 border border-neutral-800 rounded-3xl shadow-2xl shadow-black p-6 md:p-8 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-6 border-b border-neutral-800">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-600/10 border border-red-500/30 rounded-2xl">
              {getIcon(hotspot.id)}
            </div>
            <div>
              <span className="text-xs uppercase tracking-widest text-red-400 font-mono block">{carName}</span>
              <h3 className="text-xl md:text-2xl font-bold tracking-tight text-white">{hotspot.title}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white bg-neutral-800 hover:bg-neutral-700 rounded-xl transition-all"
            title="Close Modal"
            aria-label="Close hotspot details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="py-6 space-y-6">
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-neutral-400 mb-2">Engineering Overview</h4>
            <p className="text-neutral-200 text-sm md:text-base leading-relaxed">{hotspot.details.description}</p>
          </div>

          {/* Specs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {hotspot.details.specs.map((spec, idx) => (
              <div key={idx} className="bg-neutral-950/60 border border-neutral-800/80 p-3.5 rounded-2xl">
                <span className="text-xs text-neutral-400 block font-mono mb-1">{spec.label}</span>
                <span className="text-sm font-bold text-white font-mono">{spec.value}</span>
              </div>
            ))}
          </div>

          {/* Materials if available */}
          {hotspot.details.materials && hotspot.details.materials.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">Craftsmanship Materials</h4>
              <div className="flex flex-wrap gap-2">
                {hotspot.details.materials.map((mat, idx) => (
                  <span key={idx} className="px-3 py-1 bg-neutral-800 border border-neutral-700 rounded-full text-xs text-neutral-200 font-medium">
                    {mat}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-neutral-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-red-600/30"
          >
            Close Analysis
          </button>
        </div>
      </div>
    </div>
  );
}
