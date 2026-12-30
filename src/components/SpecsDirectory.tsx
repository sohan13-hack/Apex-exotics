import { useState, useEffect } from 'react';
import { CARS, CarData } from '../data/cars';
import { BookOpen, Search, ExternalLink, ArrowRight } from 'lucide-react';

export function SpecsDirectory() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCar, setSelectedCar] = useState<CarData | null>(null);

  useEffect(() => {
    if (!selectedCar) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCar(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCar]);

  const filteredCars = CARS.filter(car => 
    car.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    car.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    car.engine.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-neutral-950 text-white pt-28 pb-24 md:pb-20 px-4 md:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono uppercase tracking-widest">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Comprehensive Specifications Database</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">Hypercar Archives</h1>
          <p className="text-neutral-400 max-w-xl mx-auto text-sm md:text-base">
            Official figures, official manufacturer specifications, heritage, and verified Wikimedia photo attributions for all 11 hypercars.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-md mx-auto relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            aria-label="Search hypercars by model, brand, or engine"
            placeholder="Search by model, brand, or engine..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-neutral-900 border border-neutral-800 rounded-2xl pl-11 pr-4 py-3 text-white text-sm focus:outline-none focus:border-red-500 transition-all shadow-lg"
          />
        </div>

        {/* Cars Grid or Empty State */}
        {filteredCars.length === 0 ? (
          <div className="max-w-md mx-auto text-center py-12 px-6 bg-neutral-900/50 border border-neutral-800 rounded-3xl space-y-3">
            <p className="text-sm font-mono text-neutral-300">
              No hypercars match &ldquo;{searchTerm}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition-colors"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCars.map(car => (
              <button
                key={car.id}
                type="button"
                onClick={() => setSelectedCar(car)}
                className="text-left group bg-neutral-900/60 border border-neutral-800 hover:border-red-500/50 rounded-3xl overflow-hidden shadow-xl transition-all duration-300 cursor-pointer flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <div className="relative h-48 overflow-hidden bg-neutral-950">
                  <img
                    src={car.photo.url}
                    alt={car.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent" />
                  <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full border border-neutral-800 text-[10px] font-mono text-neutral-300">
                    {car.year}
                  </div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <span className="text-[10px] uppercase tracking-widest text-red-400 font-mono block">{car.brand}</span>
                    <h3 className="text-lg font-bold text-white">{car.name}</h3>
                  </div>
                </div>

                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between w-full">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-neutral-400">Power:</span>
                      <span className="text-red-400 font-bold">{car.power}</span>
                    </div>
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-neutral-400">0-100 km/h:</span>
                      <span className="text-white font-bold">{car.acceleration}</span>
                    </div>
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-neutral-400">Top Speed:</span>
                      <span className="text-white font-bold">{car.topSpeed}</span>
                    </div>
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-neutral-400">Price:</span>
                      <span className="text-white font-bold">{car.price}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
                    <span>View Details &amp; History</span>
                    <ArrowRight className="w-4 h-4 text-red-500 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Selected Car Modal */}
        {selectedCar && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn"
            onClick={() => setSelectedCar(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedCar.name} Details`}
          >
            <div 
              className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-neutral-900 border border-neutral-800 rounded-3xl shadow-2xl p-6 md:p-8 text-white space-y-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between border-b border-neutral-800 pb-4">
                <div>
                  <span className="text-xs uppercase tracking-widest text-red-400 font-mono">{selectedCar.brand}</span>
                  <h2 className="text-2xl md:text-3xl font-bold">{selectedCar.name} ({selectedCar.year})</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCar(null)}
                  aria-label="Close specifications"
                  className="p-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-xl"
                >
                  ✕
                </button>
              </div>

              <div className="relative h-64 md:h-80 rounded-2xl overflow-hidden bg-neutral-950 border border-neutral-800">
                <img src={selectedCar.photo.url} alt={selectedCar.name} className="w-full h-full object-cover" />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-neutral-950 p-3.5 rounded-2xl border border-neutral-800">
                  <span className="text-xs text-neutral-400 font-mono block">Price</span>
                  <span className="text-sm font-bold">{selectedCar.price}</span>
                </div>
                <div className="bg-neutral-950 p-3.5 rounded-2xl border border-neutral-800">
                  <span className="text-xs text-neutral-400 font-mono block">Top Speed</span>
                  <span className="text-sm font-bold">{selectedCar.topSpeed}</span>
                </div>
                <div className="bg-neutral-950 p-3.5 rounded-2xl border border-neutral-800">
                  <span className="text-xs text-neutral-400 font-mono block">0-100 km/h</span>
                  <span className="text-sm font-bold">{selectedCar.acceleration}</span>
                </div>
                <div className="bg-neutral-950 p-3.5 rounded-2xl border border-neutral-800">
                  <span className="text-xs text-neutral-400 font-mono block">Power</span>
                  <span className="text-sm font-bold text-red-400">{selectedCar.power}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-400 mb-1">Heritage &amp; History</h3>
                  <p className="text-neutral-200 text-sm leading-relaxed">{selectedCar.history}</p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-400 mb-2">Fun Facts &amp; Engineering Highlights</h3>
                  <ul className="space-y-2">
                    {selectedCar.funFacts.map((fact, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs md:text-sm text-neutral-300">
                        <span className="text-red-500 font-bold">•</span>
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-neutral-800">
                  <span className="text-xs text-neutral-400 font-mono block mb-1">Wikimedia Commons Photo License &amp; Attribution</span>
                  <a
                    href={selectedCar.photo.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-red-400 hover:underline flex items-center gap-1"
                  >
                    Photo by {selectedCar.photo.photographer} ({selectedCar.photo.license}) <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setSelectedCar(null)}
                  className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-sm shadow-lg"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
