import { Home, Car, Scale, BookOpen, FileText, ChevronUp, Sparkles } from 'lucide-react';
import { SoundEngine } from './SoundEngine';

interface NavbarProps {
  activeTab: 'home' | 'cars' | 'compare' | 'specs' | 'readme';
  setActiveTab: (tab: 'home' | 'cars' | 'compare' | 'specs' | 'readme') => void;
  currentCarName: string;
  soundProfile: {
    baseFreq: number;
    maxFreq: number;
    harmonics: number;
    type: 'v6' | 'v8' | 'v12' | 'w16' | 'flat6' | 'flat-v8';
  };
  scrollProgress: number; // 0 to 100
}

export function Navbar({ activeTab, setActiveTab, currentCarName, soundProfile, scrollProgress }: NavbarProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Calculate tachometer needle rotation angle (-90deg to +90deg based on scrollProgress)
  const tachAngle = -90 + (scrollProgress / 100) * 180;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 py-3 pointer-events-none transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        
        {/* Logo Brand */}
        <div className="pointer-events-auto flex items-center gap-2.5 shrink-0 bg-neutral-950/80 border border-neutral-800/80 backdrop-blur-xl px-3.5 py-2 rounded-2xl shadow-2xl shadow-black/50">
          <div className="relative flex items-center justify-center w-8 h-8 shrink-0 bg-gradient-to-br from-red-600 to-neutral-900 rounded-xl shadow-inner border border-red-500/40">
            <Sparkles className="w-4 h-4 text-red-400 animate-pulse" />
          </div>
          <div className="whitespace-nowrap">
            <span className="font-black text-xs sm:text-sm tracking-wider text-white uppercase font-mono block">APEX // EXOTICS</span>
            <span className="text-[10px] text-neutral-400 font-mono tracking-widest hidden lg:block">CINEMATIC HYPERCARS</span>
          </div>
        </div>

        {/* Floating Carbon-Fiber Glass Dock */}
        <nav className="pointer-events-auto hidden md:flex items-center gap-1 lg:gap-1.5 bg-neutral-950/90 border border-red-600/30 backdrop-blur-2xl px-2.5 lg:px-3 py-2 rounded-2xl shadow-2xl shadow-black/80 ring-1 ring-white/5 shrink-0">
          
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
              activeTab === 'home'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/40 border border-red-500/50'
                : 'text-neutral-300 hover:text-white hover:bg-neutral-900/80'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cars')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
              activeTab === 'cars'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/40 border border-red-500/50'
                : 'text-neutral-300 hover:text-white hover:bg-neutral-900/80'
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>Cars</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('compare')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
              activeTab === 'compare'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/40 border border-red-500/50'
                : 'text-neutral-300 hover:text-white hover:bg-neutral-900/80'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Compare</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('specs')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'specs'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/40 border border-red-500/50'
                : 'text-neutral-300 hover:text-white hover:bg-neutral-900/80'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Specs</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('readme')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'readme'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/40 border border-red-500/50'
                : 'text-neutral-300 hover:text-white hover:bg-neutral-900/80'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Readme</span>
          </button>

          {/* Mini Tachometer Scroll Progress Indicator */}
          <div className="flex items-center gap-2 pl-3 ml-2 border-l border-neutral-800">
            <div className="relative w-8 h-8 flex items-center justify-center bg-neutral-900 rounded-full border border-neutral-800 overflow-hidden" title={`Scroll Progress: ${Math.round(scrollProgress)}%`}>
              {/* Tach Needle */}
              <div 
                className="absolute bottom-1 w-0.5 h-3 bg-red-500 origin-bottom transition-transform duration-75"
                style={{ transform: `rotate(${tachAngle}deg)` }}
              />
              <div className="w-2 h-2 bg-white rounded-full z-10" />
            </div>
            <div className="text-[10px] font-mono text-neutral-400 hidden xl:block">
              <span className="text-red-400 font-bold block">{Math.round(scrollProgress)}%</span>
              <span>TACH</span>
            </div>
          </div>
        </nav>

        {/* Right Side: Sound Engine & Top Scroll */}
        <div className="pointer-events-auto flex items-center gap-2">
          <SoundEngine currentCarName={currentCarName} soundProfile={soundProfile} />
          
          <button
            type="button"
            onClick={scrollToTop}
            className="p-2.5 bg-neutral-950/80 border border-neutral-800 text-neutral-300 hover:text-white hover:border-red-500/50 rounded-2xl backdrop-blur-xl shadow-xl transition-all"
            title="Scroll to Top"
            aria-label="Scroll to Top"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Mobile Bottom Bar Dock */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-50 pointer-events-auto">
        <div className="flex items-center justify-around bg-neutral-950/95 border border-red-500/30 backdrop-blur-2xl py-3 px-2 rounded-2xl shadow-2xl shadow-black">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'home' ? 'text-red-500 font-bold' : 'text-neutral-400 font-medium'}`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px]">Home</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cars')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'cars' ? 'text-red-500 font-bold' : 'text-neutral-400 font-medium'}`}
          >
            <Car className="w-5 h-5" />
            <span className="text-[10px]">Cars</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('compare')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'compare' ? 'text-red-500 font-bold' : 'text-neutral-400 font-medium'}`}
          >
            <Scale className="w-5 h-5" />
            <span className="text-[10px]">Compare</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('specs')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'specs' ? 'text-red-500 font-bold' : 'text-neutral-400 font-medium'}`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px]">Specs</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('readme')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'readme' ? 'text-red-500 font-bold' : 'text-neutral-400 font-medium'}`}
          >
            <FileText className="w-5 h-5" />
            <span className="text-[10px]">Readme</span>
          </button>
        </div>
      </div>
    </header>
  );
}
