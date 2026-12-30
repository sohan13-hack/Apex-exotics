import { useState, useEffect } from 'react';
import { CARS } from './data/cars';
import { Navbar } from './components/Navbar';
import { CarSlide } from './components/CarSlide';
import { CompareView } from './components/CompareView';
import { SpecsDirectory } from './components/SpecsDirectory';
import { ReadmeView } from './components/ReadmeView';
import { CalibrationMode } from './components/CalibrationMode';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'cars' | 'compare' | 'specs' | 'readme'>('home');
  const [currentCarIndex, setCurrentCarIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isCalibration, setIsCalibration] = useState(false);
  const [pendingScrollCarId, setPendingScrollCarId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('calibrate') === '1') {
      setIsCalibration(true);
    }
  }, []);

  useEffect(() => {
    if (isCalibration || activeTab !== 'home') {
      setScrollProgress(0);
      return;
    }

    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, progress)));
      }

      const scrollPosition = window.scrollY;
      const windowHeight = window.innerHeight || 1;
      const slideIndex = Math.round(scrollPosition / windowHeight);
      const carIndex = Math.min(CARS.length - 1, Math.max(0, slideIndex - 1));
      setCurrentCarIndex(carIndex);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isCalibration, activeTab]);

  // Scroll cleanly to top when opening Cars, Compare, Specs, or Readme
  useEffect(() => {
    if (activeTab !== 'home') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [activeTab]);

  // Scroll cleanly to target car slide after switching from another tab to 'home'
  useEffect(() => {
    if (activeTab !== 'home' || !pendingScrollCarId) return;
    const rafId = window.requestAnimationFrame(() => {
      const target = document.querySelector(`section[data-car-id="${pendingScrollCarId}"]`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setPendingScrollCarId(null);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activeTab, pendingScrollCarId]);

  // Support ArrowDown / ArrowUp / PageDown / PageUp slide navigation on Home
  useEffect(() => {
    if (isCalibration || activeTab !== 'home') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'PageDown' && e.key !== 'PageUp') {
        return;
      }
      const targetEl = e.target as HTMLElement | null;
      if (targetEl && ['INPUT', 'TEXTAREA', 'SELECT'].includes(targetEl.tagName)) return;
      if (document.querySelector('[role="dialog"]')) return;

      const vh = window.innerHeight || 1;
      const currentSlide = Math.round(window.scrollY / vh);
      const maxSlide = CARS.length; // 0 = Hero, 1..CARS.length = Cars
      const dir = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : -1;
      const nextSlide = Math.min(maxSlide, Math.max(0, currentSlide + dir));

      if (nextSlide !== currentSlide) {
        e.preventDefault();
        window.scrollTo({ top: nextSlide * vh, behavior: 'smooth' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCalibration, activeTab]);

  if (isCalibration) {
    return <CalibrationMode />;
  }

  const currentCar = CARS[currentCarIndex] || CARS[0];

  return (
    <div className="min-h-screen bg-neutral-950 text-white selection:bg-red-600 selection:text-white">
      
      {/* Floating Navbar & Dock */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentCarName={currentCar.name}
        soundProfile={currentCar.soundProfile}
        scrollProgress={scrollProgress}
      />

      {/* Main Tab Views */}
      {activeTab === 'compare' && <CompareView />}
      {activeTab === 'specs' && <SpecsDirectory />}
      {activeTab === 'readme' && (
        <ReadmeView
          onSelectCar={(carId, idx) => {
            setCurrentCarIndex(idx);
            setPendingScrollCarId(carId);
            setActiveTab('home');
          }}
          onNavigateTab={(tab) => setActiveTab(tab)}
        />
      )}
      {activeTab === 'cars' && (
        <div className="pt-24 pb-24 md:pb-16 px-4 md:px-8 max-w-7xl mx-auto space-y-8">
          <div className="text-center space-y-3">
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">All 11 Hypercars</h1>
            <p className="text-neutral-400 text-sm md:text-base">Explore the complete cinematic garage collection.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CARS.map((car, idx) => (
              <button
                key={car.id}
                type="button"
                onClick={() => {
                  setCurrentCarIndex(idx);
                  setPendingScrollCarId(car.id);
                  setActiveTab('home');
                }}
                className="text-left bg-neutral-950 border border-neutral-800 hover:border-red-500 rounded-3xl overflow-hidden cursor-pointer shadow-xl transition-all group focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <div className="relative h-48 overflow-hidden bg-neutral-900">
                  <img src={car.photo.url} alt={car.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-5 space-y-2">
                  <span className="text-xs uppercase font-mono text-red-500">{car.brand}</span>
                  <h3 className="text-lg font-bold text-white">{car.name}</h3>
                  <div className="flex justify-between text-xs font-mono text-neutral-400 pt-2 border-t border-neutral-900">
                    <span>{car.year}</span>
                    <span className="text-white font-bold">{car.price}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'home' && (
        <main className="relative snap-y snap-mandatory">
          {/* Hero Landing Intro Slide */}
          <section className="relative w-full h-screen snap-start flex flex-col items-center justify-center bg-gradient-to-b from-neutral-900 via-neutral-950 to-black text-center px-4">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.15)_0%,transparent_70%)] pointer-events-none" />
            
            <div className="relative z-10 max-w-4xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono uppercase tracking-widest shadow-lg">
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span>Cinematic Supercar Showcase</span>
              </div>
              
              <h1 className="text-4xl md:text-7xl font-black tracking-tight uppercase">
                APEX <span className="text-red-600">EXOTICS</span>
              </h1>
              
              <p className="text-neutral-300 max-w-2xl mx-auto text-sm md:text-lg leading-relaxed">
                Experience 11 of the world's most breathtaking hypercars. Featuring verified Wikimedia photography, interactive engineering hotspots, simulated exhaust audio, and side-by-side comparisons.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <button
                  onClick={() => {
                    window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
                  }}
                  className="px-8 py-3.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-2xl shadow-xl shadow-red-600/30 flex items-center gap-2 transition-all transform hover:scale-105"
                >
                  <span>Start Scroll Experience</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveTab('compare')}
                  className="px-8 py-3.5 bg-neutral-900 hover:bg-neutral-800 text-white font-semibold rounded-2xl border border-neutral-800 transition-all"
                >
                  Compare Cars
                </button>
              </div>
            </div>

            <div className="absolute bottom-8 left-0 right-0 flex flex-col items-center gap-2 text-xs text-neutral-400 font-mono animate-bounce">
              <span>Scroll down or swipe to enter the garage</span>
              <div className="w-1.5 h-3 bg-red-500 rounded-full" />
            </div>
          </section>

          {/* 11 Car Slides */}
          {CARS.map((car, index) => (
            <CarSlide key={car.id} car={car} index={index} totalCars={CARS.length} />
          ))}
        </main>
      )}

    </div>
  );
}
