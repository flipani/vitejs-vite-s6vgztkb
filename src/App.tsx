import "./index.css"; 
import React, { useState, useEffect, useRef } from 'react';
import { 
  Database, Shield, TrendingUp, Activity, 
  RefreshCw, Hexagon, Zap, Cpu, FileCheck, 
  Layout, Layers, GitMerge, 
  Factory, ShoppingCart, Truck, Zap as ZapIcon, 
  Hotel, Users, Leaf, Key, Scale, 
  AlertTriangle, BarChart3, Globe, Box,
  BrainCircuit, Plane, Lock, Wrench,
  Thermometer, Syringe, HardHat, X, Sparkles,
  Maximize, Minimize
} from 'lucide-react';

// --- CONFIGURAZIONE ---
const apiKey = ""; // Inserisci qui la tua API Key se vuoi testare l'AI

// --- DATABASE (Versione Compatta per CodeSandbox) ---
const SOLUTIONS_DB = {
  secure: [
    { industry: 'manufacturing', title: "HSE SAFETY AI MONITOR", tags: ["Rilevamento DPI", "Zone Pericolose"], Icon: Shield },
    { industry: 'retail', title: "ANTI-FRAUD POS AGENT", tags: ["Analisi Scontrini", "Video Match"], Icon: Shield },
    { industry: 'supply', title: "EXPORT COMPLIANCE BOT", tags: ["Dogana Auto", "Sanzioni Check"], Icon: Globe },
    { industry: 'energy', title: "GRID SECURITY SENTINEL", tags: ["Attacchi SCADA", "Normativa NIS2"], Icon: ZapIcon },
    { industry: 'hospitality', title: "IDENTITY ACCESS GUARD", tags: ["Check-in Biometrico", "VIP Privacy"], Icon: Users },
  ],
  optimize: [
    { industry: 'manufacturing', title: "OEE PREDICTIVE MAINT.", tags: ["Vibrazione", "Temp. Forno"], Icon: Cpu },
    { industry: 'retail', title: "SHIFT SCHEDULING AI", tags: ["Meteo vs Staff", "Costo Lavoro"], Icon: Users },
    { industry: 'supply', title: "WAREHOUSE SLOT OPTIMIZER", tags: ["Percorsi Picking", "Heatmap"], Icon: Box },
    { industry: 'energy', title: "PEAK SHAVING AUTO-SWITCH", tags: ["Taglio Costi", "Batterie"], Icon: ZapIcon },
  ],
  growth: [
    { industry: 'retail', title: "HYPER-PERSONAL OFFER", tags: ["Loyalty 1-to-1", "Next Best Action"], Icon: TrendingUp },
    { industry: 'hospitality', title: "DYNAMIC ROOM PRICING", tags: ["Eventi Locali", "RevPAR Boost"], Icon: Hotel },
    { industry: 'manufacturing', title: "CPQ QUOTE GENERATOR", tags: ["Configuratore 3D", "Margine Auto"], Icon: Factory },
  ]
};

const FUSION_DB_FALLBACK: Record<string, { title: string; tags: string[]; Icon: any }> = {
    retail: { title: "UNIFIED STORE OS", tags: ["Fraud Prev", "Shift Opti", "Loyalty AI"], Icon: ShoppingCart },
    manufacturing: { title: "AUTONOMOUS FACTORY BRAIN", tags: ["Safety AI", "OEE Max", "CPQ Auto"], Icon: Factory },
    hospitality: { title: "TOTAL GUEST EXPERIENCE", tags: ["Access Guard", "Waste Cut", "Dyn. Price"], Icon: Hotel },
    supply: { title: "LOGISTICS CONTROL TOWER", tags: ["Customs AI", "Route Dyn", "Spot Quote"], Icon: Truck },
    energy: { title: "SMART GRID ORCHESTRATOR", tags: ["Grid Def", "Peak Shave", "Trading Bot"], Icon: ZapIcon },
    service: { title: "INTEGRATED SERVICES PLATFORM", tags: ["GDPR Shield", "SLA Guard", "Churn Prev"], Icon: BrainCircuit }
};

type Sector = 'secure' | 'optimize' | 'growth';
type IndustryKey = 'retail' | 'manufacturing' | 'hospitality' | 'supply' | 'energy' | 'service';

// --- HOOKS ---
const useIsMobile = () => {
    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 850); // Aumentato breakpoint per tablet/piccoli laptop
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);
    return isMobile;
};

const PPKCorporateKiosk = () => {
  const isMobile = useIsMobile();
  
  const [activeSector, setActiveSector] = useState<Sector | null>(null);
  const [activeIndustry, setActiveIndustry] = useState<string | null>(null); 
  const [fusionMode, setFusionMode] = useState(false); 
  const [solution, setSolution] = useState<{ title: string; subtitle: string; Icon: any; tags: string[] } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [idleTimer, setIdleTimer] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdleTimer(prev => prev + 1);
      if (idleTimer > 45) reset(); 
    }, 1000);
    const resetIdle = () => setIdleTimer(0);
    window.addEventListener('click', resetIdle);
    window.addEventListener('touchstart', resetIdle);
    return () => { clearInterval(timer); window.removeEventListener('click', resetIdle); window.removeEventListener('touchstart', resetIdle); };
  }, [idleTimer]);

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullScreen = () => {
      if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(err => console.log(err));
      } else {
          if (document.exitFullscreen) document.exitFullscreen();
      }
  };

  const clearProcessing = () => {
      if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
      }
  }

  // --- GEMINI API CALL ---
  const generateFusionWithGemini = async (industry: string) => {
    setIsAiGenerating(true);
    try {
        const prompt = `
            Sei un esperto stratega di prodotto software B2B industriale.
            Genera una soluzione software innovativa che unisce i concetti di SECURITY, OPTIMIZATION e GROWTH per l'industria: ${industry.toUpperCase()}.
            OUTPUT JSON SOLO: { "title": "Titolo Inglese Breve", "subtitle": "Sottotitolo", "tags": ["Tag1", "Tag2", "Tag3"] }
        `;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        const jsonStr = text.replace(/```json|```/g, '').trim();
        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Gemini API Error:", error);
        return null; 
    } finally {
        setIsAiGenerating(false);
    }
  };

  // --- ACTIONS ---
  const activateSector = (sector: Sector) => {
      setIdleTimer(0); 
      clearProcessing();
      if (fusionMode) setFusionMode(false); 
      setSolution(null);
      setActiveSector(sector);
      setIsProcessing(true);

      const cat = SOLUTIONS_DB[sector] || SOLUTIONS_DB['secure']; 
      const randomSol = cat[Math.floor(Math.random() * cat.length)];
      setActiveIndustry(randomSol.industry);

      timeoutRef.current = window.setTimeout(() => {
        setIsProcessing(false);
        setSolution({
            title: randomSol.title,
            subtitle: `${sector.toUpperCase()} + ${randomSol.industry.toUpperCase()}`,
            Icon: randomSol.Icon,
            tags: randomSol.tags
        });
      }, 1000);
  };

  const activateIndustryInput = (industry: IndustryKey) => {
      setIdleTimer(0);
      clearProcessing();
      if (fusionMode) setFusionMode(false);
      setSolution(null);
      setActiveIndustry(industry);
      setIsProcessing(true);

      const matchingSolutions: { sol: any, sector: Sector }[] = [];
      (Object.keys(SOLUTIONS_DB) as Sector[]).forEach(sector => {
          const solutions = SOLUTIONS_DB[sector];
          solutions.forEach(sol => {
              if (sol.industry === industry) matchingSolutions.push({ sol, sector });
          });
      });

      if (matchingSolutions.length > 0) {
          const pick = matchingSolutions[Math.floor(Math.random() * matchingSolutions.length)];
          setActiveSector(pick.sector);
          timeoutRef.current = window.setTimeout(() => {
            setIsProcessing(false);
            setSolution({
                title: pick.sol.title,
                subtitle: `${industry.toUpperCase()} VIA ${pick.sector.toUpperCase()}`,
                Icon: pick.sol.Icon,
                tags: pick.sol.tags
            });
          }, 1000);
      } else {
          setIsProcessing(false);
          reset();
      }
  };

  const triggerFusion = async () => {
      setIdleTimer(0);
      clearProcessing();
      setSolution(null);
      setFusionMode(true); 
      setActiveSector(null); 
      setIsProcessing(true);

      const industries = Object.keys(FUSION_DB_FALLBACK);
      const randomIndustryKey = industries[Math.floor(Math.random() * industries.length)];
      setActiveIndustry(randomIndustryKey);

      const aiResult = await generateFusionWithGemini(randomIndustryKey);
      const fallbackSol = FUSION_DB_FALLBACK[randomIndustryKey];
      
      const finalSol = aiResult ? {
          title: aiResult.title,
          tags: aiResult.tags,
          subtitle: aiResult.subtitle || `AI FUSION: ${randomIndustryKey.toUpperCase()}`,
          Icon: fallbackSol.Icon 
      } : {
          ...fallbackSol,
          subtitle: `FUSION: ${randomIndustryKey.toUpperCase()}`
      };

      setIsProcessing(false);
      setSolution(finalSol);
  };

  const reset = () => {
      setIdleTimer(0);
      clearProcessing();
      setActiveSector(null);
      setActiveIndustry(null);
      setSolution(null);
      setIsProcessing(false);
      setFusionMode(false);
      setIsAiGenerating(false);
  }

  // --- GEOMETRY ---
  const coords = isMobile ? {
      optimize: { x1: 500, y1: 150, x2: 500, y2: 350 },
      secure: { x1: 200, y1: 820, x2: 420, y2: 650 }, 
      growth: { x1: 800, y1: 820, x2: 580, y2: 650 },
      ind_left: { x1: 100, x2: 380 },
      ind_right: { x1: 900, x2: 620 },
      cx: 500, cy: 500, r_outer: 350, r_inner: 200
  } : {
      optimize: { x1: 500, y1: 130, x2: 500, y2: 320 }, 
      secure: { x1: 280, y1: 720, x2: 400, y2: 620 },   
      growth: { x1: 720, y1: 720, x2: 600, y2: 620 },   
      ind_left: { x1: 120, x2: 350 },
      ind_right: { x1: 880, x2: 650 },
      cx: 500, cy: 500, r_outer: 350, r_inner: 180
  };

  return (
    <div className="w-full h-screen bg-white overflow-hidden flex flex-col items-center justify-center relative font-sans text-zinc-900 select-none">
      
      {/* BACKGROUND */}
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#f0f0f0 1px, transparent 1px), linear-gradient(90deg, #f0f0f0 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      
      {/* HEADER */}
      <div className="absolute top-4 left-4 md:top-12 md:left-12 z-30 pointer-events-none">
        <div className="flex flex-col gap-1">
            <h1 className="text-xl md:text-3xl font-bold tracking-tight text-black leading-none">PPK SEMANTIC GRAPH</h1>
            <div className="flex items-center gap-3">
                <div className="h-[2px] w-8 md:w-12 bg-yellow-400"></div>
                <p className="text-[8px] md:text-[10px] font-bold text-zinc-400 tracking-[0.2em] uppercase">GROWING TOGETHER</p>
            </div>
        </div>
      </div>

      {/* FULLSCREEN TOGGLE */}
      <div className="absolute top-4 right-4 md:top-12 md:right-12 z-50">
          <button 
            onClick={(e) => { e.stopPropagation(); toggleFullScreen(); }}
            className="bg-white border-2 border-zinc-200 hover:border-black text-black p-2 rounded-lg transition-all shadow-sm hover:shadow-md active:scale-95"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
          </button>
      </div>

      {/* CONTROLS (Adaptive positioning) */}
      <div className={`absolute z-40 flex gap-4 transition-all duration-500 
          ${isMobile ? 'bottom-4 w-full justify-center px-4' : 'bottom-12 w-full justify-between px-12'}`}>
          
          {/* FIX: Simplified Button Content to avoid double text */}
          <button onClick={(e) => { e.stopPropagation(); reset(); }} className="group h-12 px-6 bg-white border-2 border-black hover:bg-black hover:text-white transition-all shadow-lg flex items-center gap-2 active:scale-95">
            <RefreshCw size={14} className="group-hover:rotate-180 transition-transform"/> 
            <span className="font-bold text-[10px] tracking-widest uppercase">RESET</span>
          </button>

          <button onClick={(e) => { e.stopPropagation(); triggerFusion(); }} className={`h-12 px-6 md:h-20 md:w-20 rounded-full flex md:flex-col items-center justify-center gap-2 transition-all shadow-xl active:scale-95
                ${fusionMode || isProcessing && fusionMode ? 'bg-black text-white ring-4 ring-yellow-400' : 'bg-black text-white'}
            `}>
            {isAiGenerating ? <Sparkles size={isMobile ? 16 : 24} className="animate-spin" /> : <GitMerge size={isMobile ? 16 : 24} />}
            <span className="font-bold text-[10px] tracking-widest uppercase">FUSION</span>
          </button>
      </div>

      {/* --- MAIN CONTAINER --- */}
      <div className="relative w-full h-full flex items-center justify-center p-4 md:p-12">
        
        {/* SVG LAYER */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet">
           <circle cx={coords.cx} cy={coords.cy} r={coords.r_outer} fill="none" stroke="#f4f4f5" strokeWidth="1.5" />
           <circle cx={coords.cx} cy={coords.cy} r={coords.r_inner} fill="none" stroke="#f4f4f5" strokeWidth="1.5" />
           <g strokeWidth={isProcessing ? "3" : "1.5"} className="transition-all duration-500">
             <line x1={coords.optimize.x1} y1={coords.optimize.y1} x2={coords.optimize.x2} y2={coords.optimize.y2} stroke={activeSector === 'optimize' || fusionMode ? "#000" : "#e4e4e7"} /> 
             <line x1={coords.secure.x1} y1={coords.secure.y1} x2={coords.secure.x2} y2={coords.secure.y2} stroke={activeSector === 'secure' || fusionMode ? "#000" : "#e4e4e7"} /> 
             <line x1={coords.growth.x1} y1={coords.growth.y1} x2={coords.growth.x2} y2={coords.growth.y2} stroke={activeSector === 'growth' || fusionMode ? "#000" : "#e4e4e7"} /> 
           </g>
           <g strokeWidth={isProcessing ? "2" : "0"} stroke="#EAB308" strokeDasharray="4 4" className="transition-all duration-500">
                <line x1={coords.ind_left.x1} y1={isMobile?300:350} x2={coords.ind_left.x2} y2={isMobile?450:500} opacity={activeIndustry === 'retail' || activeIndustry === 'all' ? 1 : 0} />
                <line x1={coords.ind_left.x1} y1={isMobile?400:450} x2={coords.ind_left.x2} y2={isMobile?500:500} opacity={activeIndustry === 'manufacturing' || activeIndustry === 'all' ? 1 : 0} />
                <line x1={coords.ind_left.x1} y1={isMobile?500:550} x2={coords.ind_left.x2} y2={isMobile?550:500} opacity={activeIndustry === 'hospitality' || activeIndustry === 'all' ? 1 : 0} />
                <line x1={coords.ind_right.x1} y1={isMobile?300:350} x2={coords.ind_right.x2} y2={isMobile?450:500} opacity={activeIndustry === 'supply' || activeIndustry === 'all' ? 1 : 0} />
                <line x1={coords.ind_right.x1} y1={isMobile?400:450} x2={coords.ind_right.x2} y2={isMobile?500:500} opacity={activeIndustry === 'energy' || activeIndustry === 'all' ? 1 : 0} />
                <line x1={coords.ind_right.x1} y1={isMobile?500:550} x2={coords.ind_right.x2} y2={isMobile?550:500} opacity={activeIndustry === 'service' || activeIndustry === 'all' ? 1 : 0} />
           </g>
        </svg>

        {/* --- CENTRAL CORE --- */}
        <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 
            w-48 h-48 md:w-72 md:h-72 bg-white rounded-full border-[4px] md:border-[6px] flex flex-col items-center justify-center transition-all duration-700 shadow-2xl
            ${isProcessing ? 'border-yellow-400 scale-95' : 'border-white shadow-xl'}
            ${solution ? 'border-white ring-4 ring-zinc-100 scale-105' : ''}
        `}>
             <div className="text-center z-10 p-4 md:p-6">
                {isProcessing ? (
                     <div className="flex flex-col items-center animate-pulse">
                        {isAiGenerating ? (
                            <Sparkles size={isMobile ? 24 : 32} className="text-black mb-2 md:mb-3 animate-spin" />
                        ) : (
                            <Zap size={isMobile ? 24 : 32} className="text-black mb-2 md:mb-3 fill-current" />
                        )}
                        <div className="text-[8px] md:text-[10px] font-black text-black tracking-widest uppercase animate-pulse">
                            {isAiGenerating ? "AI GENERATING..." : fusionMode ? "FUSING..." : "PROCESSING..."}
                        </div>
                     </div>
                ) : solution ? (
                     <div className="flex flex-col items-center animate-in fade-in zoom-in duration-500">
                         <div className="bg-black text-white p-2 md:p-3 rounded-full mb-2 md:mb-3 shadow-lg">
                            <solution.Icon size={isMobile ? 20 : 32} strokeWidth={2} />
                         </div>
                         <div className="text-[8px] md:text-[10px] font-bold uppercase text-zinc-400 tracking-widest">READY</div>
                     </div>
                ) : (
                    <>
                        <Hexagon size={isMobile ? 32 : 40} className="text-zinc-200 mx-auto mb-2 md:mb-3 stroke-1" />
                        <div className="text-[8px] md:text-[10px] font-bold text-zinc-300 tracking-[0.2em] uppercase">IDLE</div>
                    </>
                )}
            </div>
        </div>

        {/* --- SOLUTION CARD --- */}
        {solution && (
             <div className="absolute z-50 top-[20%] md:top-[25%] w-[90%] md:w-full max-w-xl animate-in slide-in-from-bottom-10 duration-500 fade-in">
                <div className="bg-white p-6 md:p-8 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] border-l-[8px] border-l-yellow-400 flex flex-col md:flex-row items-start gap-4 md:gap-6 relative border border-zinc-100 rounded-lg md:rounded-none">
                    <button onClick={(e) => {e.stopPropagation(); reset();}} className="absolute top-2 right-2 md:top-4 md:right-4 text-zinc-300 hover:text-black transition-colors"><X size={20} /></button>
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-zinc-50 flex items-center justify-center shrink-0 rounded md:rounded-none">
                        <solution.Icon size={isMobile ? 24 : 32} strokeWidth={1.5} className="text-black" />
                    </div>
                    <div className="flex-1 pt-1 w-full">
                        <div className="flex items-center gap-2 mb-1 md:mb-2">
                            <span className="text-[8px] md:text-[9px] font-bold text-zinc-400 uppercase tracking-widest truncate max-w-[200px]">{solution.subtitle}</span>
                            {isAiGenerating === false && fusionMode && (
                                <span className="bg-black text-white text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                                    <Sparkles size={8} /> AI
                                </span>
                            )}
                        </div>
                        <h2 className="text-xl md:text-2xl font-black text-black leading-tight uppercase mb-3 md:mb-4">{solution.title}</h2>
                        <div className="flex flex-wrap gap-2">
                            {solution.tags.map((tag, i) => (
                                <span key={i} className="text-[9px] md:text-[10px] font-bold px-2 md:px-3 py-1 md:py-1.5 bg-zinc-100 text-zinc-600 uppercase tracking-wide border border-zinc-200 rounded md:rounded-none">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
             </div>
        )}

        {/* --- SECTORS & SATELLITES (Adaptive) --- */}
        <div className="absolute top-[15%] md:top-[8%] left-1/2 -translate-x-1/2 z-30">
            <SectorButton title="OPTIMIZE" active={activeSector === 'optimize' || fusionMode} onClick={() => activateSector('optimize')} Icon={Database} compact={isMobile} />
        </div>
        <div className="absolute bottom-[25%] md:bottom-[20%] left-[10%] md:left-[25%] z-30">
             <SectorButton title="SECURE" active={activeSector === 'secure' || fusionMode} onClick={() => activateSector('secure')} Icon={Shield} compact={isMobile} />
        </div>
        <div className="absolute bottom-[25%] md:bottom-[20%] right-[10%] md:right-[25%] z-30">
             <SectorButton title="GROWTH" active={activeSector === 'growth' || fusionMode} onClick={() => activateSector('growth')} Icon={TrendingUp} compact={isMobile} />
        </div>

        <div className="absolute left-[2%] md:left-[2%] top-1/2 -translate-y-1/2 flex flex-col gap-8 md:gap-14">
             <IndustryLabel label="RETAIL" Icon={ShoppingCart} active={activeIndustry === 'retail'} onClick={() => activateIndustryInput('retail')} compact={isMobile} />
             <IndustryLabel label="MANUF." Icon={Factory} active={activeIndustry === 'manufacturing'} onClick={() => activateIndustryInput('manufacturing')} compact={isMobile} />
             <IndustryLabel label="HOSPIT." Icon={Hotel} active={activeIndustry === 'hospitality'} onClick={() => activateIndustryInput('hospitality')} compact={isMobile} />
        </div>
        
        <div className="absolute right-[2%] md:right-[2%] top-1/2 -translate-y-1/2 flex flex-col gap-8 md:gap-14 items-end">
             <IndustryLabel label="SUPPLY" Icon={Truck} active={activeIndustry === 'supply'} alignRight onClick={() => activateIndustryInput('supply')} compact={isMobile} />
             <IndustryLabel label="ENERGY" Icon={ZapIcon} active={activeIndustry === 'energy'} alignRight onClick={() => activateIndustryInput('energy')} compact={isMobile} />
             <IndustryLabel label="SERVICE" Icon={Users} active={activeIndustry === 'service'} alignRight onClick={() => activateIndustryInput('service')} compact={isMobile} />
        </div>

      </div>
    </div>
  );
};

// --- SUB COMPONENTS ---

const SectorButton = ({ title, active, onClick, Icon, compact }: any) => (
    <button 
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        className={`group relative flex items-center justify-between bg-white border-2 transition-all duration-300 hover:shadow-xl active:scale-95
            ${active ? 'border-black shadow-lg' : 'border-zinc-200 shadow-sm hover:border-zinc-400'}
            ${compact ? 'w-32 h-10 px-3' : 'w-48 h-14 px-6'}
        `}
    >
        <span className={`font-black tracking-widest uppercase ${active ? 'text-black' : 'text-zinc-400 group-hover:text-zinc-600'} ${compact ? 'text-[9px]' : 'text-xs'}`}>
            {title}
        </span>
        <div className={`flex items-center justify-center transition-colors rounded-full
            ${active ? 'bg-yellow-400 text-black' : 'bg-zinc-100 text-zinc-300'}
            ${compact ? 'w-6 h-6' : 'w-8 h-8'}
        `}>
            <Icon size={compact ? 12 : 16} strokeWidth={2} />
        </div>
    </button>
);

const IndustryLabel = ({ label, Icon, active, alignRight, onClick, compact }: any) => (
    <div 
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        className={`flex items-center opacity-80 transition-all duration-500 cursor-pointer group ${active ? 'opacity-100 scale-110' : 'opacity-40 hover:opacity-80'} 
        ${alignRight ? 'flex-row-reverse' : ''}
        ${compact ? 'gap-2' : 'gap-4'}
    `}>
        <div className={`flex items-center justify-center border transition-colors rounded-sm
            ${active ? 'border-black text-black bg-white ring-1 md:ring-2 ring-zinc-100' : 'border-zinc-200 text-zinc-300 bg-transparent group-hover:border-zinc-400 group-hover:text-zinc-500'}
            ${compact ? 'w-8 h-8' : 'w-10 h-10'}
        `}>
            <Icon size={compact ? 14 : 18} strokeWidth={1.5} />
        </div>
        <span className={`font-bold tracking-widest uppercase ${active ? 'text-black' : 'text-zinc-300 group-hover:text-zinc-500'} ${compact ? 'text-[8px]' : 'text-[10px]'}`}>
            {label}
        </span>
    </div>
);

export default PPKCorporateKiosk;