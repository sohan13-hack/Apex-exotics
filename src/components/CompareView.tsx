import { useState } from 'react';
import { CARS } from '../data/cars';
import { Scale, ExternalLink } from 'lucide-react';

export function CompareView() {
  const [car1Id, setCar1Id] = useState<string>(CARS[0].id);
  const [car2Id, setCar2Id] = useState<string>(CARS[2].id);

  const car1 = CARS.find(c => c.id === car1Id) || CARS[0];
  const car2 = CARS.find(c => c.id === car2Id) || CARS[2];

  return (
    <div className="min-h-screen bg-neutral-950 text-white pt-28 pb-24 md:pb-20 px-4 md:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono uppercase tracking-widest">
            <Scale className="w-3.5 h-3.5" />
            <span>Side-by-Side Hypercar Comparison</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">Compare Exotics</h1>
          <p className="text-neutral-400 max-w-xl mx-auto text-sm md:text-base">
            Select any two legendary machines to benchmark their performance, engine output, weight, and heritage side-by-side.
          </p>
        </div>

        {/* Car Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-neutral-900/60 border border-neutral-800 p-6 rounded-3xl backdrop-blur-xl">
          <div>
            <label htmlFor="compare-vehicle-a" className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">Select Vehicle A</label>
            <select
              id="compare-vehicle-a"
              value={car1Id}
              onChange={(e) => setCar1Id(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-red-500 transition-all"
            >
              {CARS.map(car => (
                <option key={car.id} value={car.id}>
                  {car.brand} - {car.name} ({car.year})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="compare-vehicle-b" className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">Select Vehicle B</label>
            <select
              id="compare-vehicle-b"
              value={car2Id}
              onChange={(e) => setCar2Id(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white font-semibold focus:outline-none focus:border-red-500 transition-all"
            >
              {CARS.map(car => (
                <option key={car.id} value={car.id}>
                  {car.brand} - {car.name} ({car.year})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Comparison Table / Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Car 1 Card */}
          <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
            <div className="relative h-64 md:h-80 overflow-hidden bg-neutral-950">
              <img
                src={car1.photo.url}
                alt={car1.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <span className="text-xs uppercase tracking-widest text-red-400 font-mono">{car1.brand}</span>
                <h3 className="text-2xl font-bold text-white">{car1.name}</h3>
                <span className="text-xs text-neutral-300 font-mono">{car1.year} • {car1.price}</span>
              </div>
            </div>

            <div className="p-6 space-y-4 flex-1">
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-xs text-neutral-400 font-mono block">Top Speed</span>
                <span className="text-lg font-bold text-white">{car1.topSpeed}</span>
              </div>
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-xs text-neutral-400 font-mono block">0-100 km/h</span>
                <span className="text-lg font-bold text-white">{car1.acceleration}</span>
              </div>
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-xs text-neutral-400 font-mono block">Engine Powertrain</span>
                <span className="text-base font-bold text-white">{car1.engine}</span>
              </div>
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-xs text-neutral-400 font-mono block">Power Output</span>
                <span className="text-lg font-bold text-red-400">{car1.power}</span>
              </div>
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-xs text-neutral-400 font-mono block">Dry / Kerb Weight</span>
                <span className="text-lg font-bold text-white">{car1.weight}</span>
              </div>
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-xs text-neutral-400 font-mono block">Drivetrain</span>
                <span className="text-sm font-semibold text-white">{car1.drivetrain}</span>
              </div>
              <div>
                <span className="text-xs text-neutral-400 font-mono block mb-1">Photo Attribution</span>
                <a
                  href={car1.photo.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-neutral-400 hover:text-white flex items-center gap-1 underline"
                >
                  Photo by {car1.photo.photographer} ({car1.photo.license}) <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Car 2 Card */}
          <div className="bg-neutral-900/80 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
            <div className="relative h-64 md:h-80 overflow-hidden bg-neutral-950">
              <img
                src={car2.photo.url}
                alt={car2.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <span className="text-xs uppercase tracking-widest text-red-400 font-mono">{car2.brand}</span>
                <h3 className="text-2xl font-bold text-white">{car2.name}</h3>
                <span className="text-xs text-neutral-300 font-mono">{car2.year} • {car2.price}</span>
              </div>
            </div>

            <div className="p-6 space-y-4 flex-1">
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-xs text-neutral-400 font-mono block">Top Speed</span>
                <span className="text-lg font-bold text-white">{car2.topSpeed}</span>
              </div>
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-xs text-neutral-400 font-mono block">0-100 km/h</span>
                <span className="text-lg font-bold text-white">{car2.acceleration}</span>
              </div>
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-xs text-neutral-400 font-mono block">Engine Powertrain</span>
                <span className="text-base font-bold text-white">{car2.engine}</span>
              </div>
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-xs text-neutral-400 font-mono block">Power Output</span>
                <span className="text-lg font-bold text-red-400">{car2.power}</span>
              </div>
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-xs text-neutral-400 font-mono block">Dry / Kerb Weight</span>
                <span className="text-lg font-bold text-white">{car2.weight}</span>
              </div>
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-xs text-neutral-400 font-mono block">Drivetrain</span>
                <span className="text-sm font-semibold text-white">{car2.drivetrain}</span>
              </div>
              <div>
                <span className="text-xs text-neutral-400 font-mono block mb-1">Photo Attribution</span>
                <a
                  href={car2.photo.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-neutral-400 hover:text-white flex items-center gap-1 underline"
                >
                  Photo by {car2.photo.photographer} ({car2.photo.license}) <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
