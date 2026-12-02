"use client";

import { useState, useEffect, useCallback, ReactNode, MouseEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { Crosshair, Eye, Settings, Shield, Database, Zap, Box, Palette, Plus, Trash2, FolderOpen, RotateCcw, X, Cpu, HardDrive, Monitor, Terminal, Fingerprint, Lock } from "lucide-react";
import Image from "next/image";

// --- DEEP & CALM LUXURY SOUND SYNTHESIZER ---
let audioCtx: AudioContext | null = null;
let globalSoundsEnabled = true; 

const playSound = (type: 'hover' | 'tab' | 'toggle') => {
  if (typeof window === 'undefined' || !globalSoundsEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    const now = audioCtx.currentTime;
    const createDeepSound = (freqStart: number, freqEnd: number, duration: number, vol: number) => {
      const osc = audioCtx!.createOscillator();
      const gain = audioCtx!.createGain();
      const filter = audioCtx!.createBiquadFilter();

      osc.connect(filter); filter.connect(gain); gain.connect(audioCtx!.destination);
      filter.type = 'lowpass'; filter.frequency.value = 250; osc.type = 'sine';
      
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.02); 
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration); 

      osc.start(now); osc.stop(now + duration + 0.1);
    };

    if (type === 'hover') createDeepSound(300, 250, 0.05, 0.01);
    else if (type === 'tab') createDeepSound(200, 100, 0.25, 0.05);
    else if (type === 'toggle') createDeepSound(150, 80, 0.15, 0.08);
  } catch (e) {}
};

// --- PRODUCT DATA ---
interface Product {
  id: string;
  name: string;
  tag: string;
  tagColor: string;
  line: string;
  features: string[];
  notes: string;
}

const PRODUCTS: Product[] = [
  {
    id: "cs2",
    name: "Counter-Strike 2",
    tag: "UPDATING",
    tagColor: "text-yellow-400",
    line: "External. Signature-less. Manual map.",
    features: [
      "Aimbot — smooth, FOV, bone priority",
      "ESP — skeleton, box, health, radar",
      "Triggerbot with delay variance",
      "Bunnyhop, no-flash, no-recoil",
      "Humanizer curve on every aim path",
    ],
    notes: "VAC. Avoid Overwatch. Last patch 6h ago.",
  },
  {
    id: "fivem",
    name: "FiveM",
    tag: "UPDATING",
    tagColor: "text-yellow-400",
    line: "Server-side aware.",
    features: [
      "ESP — players, vehicles, loot",
      "Godmode, teleport, vehicle spawner",
      "Money drop on unsecured servers",
      "Speed, fly, noclip",
      "Per-server config switching",
    ],
    notes: "FiveGuard / txAdmin may flag. Use config presets.",
  },
  {
    id: "robrun",
    name: "Rob run",
    tag: "UPDATING",
    tagColor: "text-yellow-400",
    line: "External. Byfron-aware.",
    features: [
      "Silent aim, ESP, fly, speed",
      "Teleport, auto-farm, hitbox expander",
      "No DLL — pure external injector",
      "HWID locked license",
      "Script hub for popular games",
    ],
    notes: "Byfron patch under work. ETA 24h.",
  },
  {
    id: "fortnite",
    name: "Fortnite",
    tag: "UPDATING",
    tagColor: "text-yellow-400",
    line: "EAC / BE aware. Windows only.",
    features: [
      "Aimbot — silent, FOV, prediction",
      "ESP — box, skeleton, distance, loot",
      "No-recoil, no-spread, instant build",
      "HWID lock, no spoofer needed",
      "Stream-proof overlay",
    ],
    notes: "EAC build. Last patch 3h ago.",
  },
  {
    id: "spoofer",
    name: "7purge Spoofer",
    tag: "STABLE",
    tagColor: "text-emerald-400",
    line: "Permanent hardware clean.",
    features: [
      "Disk serial, MAC, SMBIOS spoof",
      "GPU UUID + volume ID + TPM bypass",
      "Registry key scrub + trace cleaner",
      "Vanguard / EAC / BE / VAC safe",
      "One-time use per key, permanent clean",
    ],
    notes: "Run before reinstall. Antivirus off. One clean per key.",
  },
];

// --- COMPONENTS ---

const SectionHeader = ({ title, icon }: { title: string, icon: ReactNode }) => (
  <h3 className="text-sm font-semibold text-zinc-200 mb-3 flex items-center gap-2">
    <span className="text-zinc-400">{icon}</span> {title}
  </h3>
);

const ToggleRow = ({ label, defaultActive = false, addToast, onToggle }: { label: string, defaultActive?: boolean, addToast: (m: string) => void, onToggle?: (val: boolean) => void }) => {
  const [isActive, setIsActive] = useState(defaultActive);
  return (
    <div 
      className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2 cursor-pointer hover:bg-white/5 transition-colors"
      onMouseEnter={() => playSound('hover')}
      onClick={() => {
        playSound('toggle');
        setIsActive(!isActive);
        addToast(`${label} ${!isActive ? 'Enabled' : 'Disabled'}`);
        if (onToggle) onToggle(!isActive);
      }}
    >
      <span className="text-sm text-zinc-400">{label}</span>
      <button className={`w-10 h-5 rounded-full relative transition-colors focus:outline-none ${isActive ? 'bg-zinc-200' : 'bg-zinc-800'}`}>
        <div className={`w-4 h-4 rounded-full bg-panel absolute top-0.5 transition-transform ${isActive ? 'right-0.5' : 'left-0.5'}`} />
      </button>
    </div>
  );
};

const SliderRow = ({ label, initialValue, min = 0, max = 100, unit = "", addToast, onChange }: { label: string, initialValue: number, min?: number, max?: number, unit?: string, addToast: (m: string) => void, onChange?: (val: number) => void }) => {
  const [val, setVal] = useState(initialValue);
  const percentage = ((val - min) / (max - min)) * 100;
  
  return (
    <div 
      className="bg-panel/80 border border-border/50 rounded-lg p-3 mb-2 flex flex-col gap-3"
      onMouseEnter={() => playSound('hover')}
    >
      <div className="flex justify-between items-center">
        <span className="text-sm text-zinc-400">{label}</span>
        <span className="text-xs font-mono text-zinc-300">{val} {unit}</span>
      </div>
      <div className="relative w-full h-1.5 bg-zinc-800 rounded-full flex items-center">
        <div className="absolute top-0 left-0 h-full bg-zinc-300 rounded-full pointer-events-none" style={{ width: `${percentage}%` }}></div>
        <input 
          type="range" min={min} max={max} value={val} 
          onChange={(e) => {
            const newVal = Number(e.target.value);
            setVal(newVal);
            if (onChange) onChange(newVal);
          }}
          onMouseUp={() => { playSound('toggle'); addToast(`${label} set to ${val}`); }}
          className="absolute w-full h-full opacity-0 cursor-pointer"
        />
        <div className="absolute w-3 h-3 bg-white rounded-full shadow pointer-events-none transition-transform" style={{ left: `calc(${percentage}% - 6px)` }} />
      </div>
    </div>
  );
};

const SelectRow = ({ label, options, addToast }: { label: string, options: string[], addToast: (m: string) => void }) => {
  const [selected, setSelected] = useState(options[0]);
  return (
    <div className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2" onMouseEnter={() => playSound('hover')}>
      <span className="text-sm text-zinc-400">{label}</span>
      <select value={selected} onChange={(e) => { playSound('toggle'); setSelected(e.target.value); addToast(`${label} changed to ${e.target.value}`); }} className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-xs text-zinc-300 outline-none cursor-pointer hover:bg-zinc-700 transition-colors">
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );
};

const ColorRow = ({ label, defaultColor }: { label: string, defaultColor: string }) => (
  <div className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2" onMouseEnter={() => playSound('hover')}>
    <span className="text-sm text-zinc-400">{label}</span>
    <input type="color" defaultValue={defaultColor} className="w-8 h-6 rounded border border-border bg-transparent cursor-pointer" />
  </div>
);

const CyberDust = () => {
  const particles = Array.from({ length: 40 }).map((_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100, size: Math.random() * 2 + 1,
    duration: Math.random() * 20 + 20, delay: Math.random() * -30, opacity: Math.random() * 0.3 + 0.1,
  }));
  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <motion.div key={p.id} className="absolute rounded-full bg-white blur-[1px]" style={{ width: p.size, height: p.size, left: `${p.x}%`, top: `${p.y}%`, opacity: p.opacity }}
          animate={{ x: ["0vw", "20vw"], y: ["0vh", "-20vh"], opacity: [p.opacity, p.opacity * 2, p.opacity] }}
          transition={{ duration: p.duration, repeat: Infinity, ease: "linear", delay: p.delay }}
        />
      ))}
    </div>
  );
};

// --- MAIN COMPONENT ---

export default function Home() {
  const [activeTab, setActiveTab] = useState("Combat");
  const [isLoading, setIsLoading] = useState(true); 

  const [menuOpacity, setMenuOpacity] = useState(70);
  const [configs, setConfigs] = useState([{ id: '1', name: 'Default' }, { id: '2', name: 'Legit' }, { id: '3', name: 'Rage' }]);
  const [newConfigName, setNewConfigName] = useState("");

  const [toasts, setToasts] = useState<{ id: number; message: string }[]>([]);
  
  const addToast = useCallback((message: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => { setToasts((prev) => prev.filter((t) => t.id !== id)); }, 2500);
  }, []);

  const [keybind, setKeybind] = useState("XButton2");
  const [isListening, setIsListening] = useState(false);
  const [menuKeybind, setMenuKeybind] = useState("INSERT");
  const [isMenuListening, setIsMenuListening] = useState(false);

  // --- SHOWCASE & OVERLAY STATE ---
  const [productsOpen, setProductsOpen] = useState(false);
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // --- REQUIREMENTS OVERLAY STATE ---
  const [requirementsOpen, setRequirementsOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => { setIsLoading(false); }, 2500); 
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isListening && !isMenuListening) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      if (isListening) { setKeybind(e.key.toUpperCase()); setIsListening(false); addToast(`Aim Keybind set to ${e.key.toUpperCase()}`); }
      if (isMenuListening) { setMenuKeybind(e.key.toUpperCase()); setIsMenuListening(false); addToast(`Menu Keybind set to ${e.key.toUpperCase()}`); }
      playSound('toggle');
    };
    const handleMouseDown = (e: globalThis.MouseEvent) => {
      if (!isListening && !isMenuListening) return;
      e.preventDefault();
      let btnName = "";
      if (e.button === 1) btnName = "Middle Click";
      else if (e.button === 2) btnName = "Right Click";
      else if (e.button === 3) btnName = "XButton1";
      else if (e.button === 4) btnName = "XButton2";
      else btnName = `Mouse${e.button}`;
      
      if (isListening) {
        setKeybind(btnName); setIsListening(false); addToast(`Aim Keybind set to ${btnName}`);
      }
      if (isMenuListening) {
        setMenuKeybind(btnName); setIsMenuListening(false); addToast(`Menu Keybind set to ${btnName}`);
      }
      playSound('toggle');
    };
    const preventContextMenu = (e: Event) => { if (isListening || isMenuListening) e.preventDefault(); };
    window.addEventListener("keydown", handleKeyDown); window.addEventListener("mousedown", handleMouseDown); window.addEventListener("contextmenu", preventContextMenu);
    return () => { window.removeEventListener("keydown", handleKeyDown); window.removeEventListener("mousedown", handleMouseDown); window.removeEventListener("contextmenu", preventContextMenu); };
  }, [isListening, isMenuListening, addToast]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedProduct) setSelectedProduct(null);
        else if (requirementsOpen) setRequirementsOpen(false);
        else if (productsOpen) setProductsOpen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [productsOpen, selectedProduct, requirementsOpen]);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["22deg", "-22deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-22deg", "22deg"]);
  const translateX = useTransform(mouseXSpring, [-0.5, 0.5], ["-15px", "15px"]);
  const translateY = useTransform(mouseYSpring, [-0.5, 0.5], ["-15px", "15px"]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => { x.set(0); y.set(0); };

  const handleCreateConfig = () => {
    if (!newConfigName.trim()) return;
    setConfigs([...configs, { id: Date.now().toString(), name: newConfigName }]);
    addToast(`Config "${newConfigName}" created`); setNewConfigName(""); playSound('toggle');
  };

  const handleDeleteConfig = (id: string, name: string) => {
    setConfigs(configs.filter(c => c.id !== id)); addToast(`Config "${name}" deleted`); playSound('toggle');
  };

  const toggleProducts = () => {
    playSound('tab');
    setSelectedProduct(null);
    setRequirementsOpen(false);
    setProductsOpen(prev => !prev);
  };

  const toggleRequirements = () => {
    playSound('tab');
    setSelectedProduct(null);
    setProductsOpen(false);
    setRequirementsOpen(prev => !prev);
  };

  const navItems = [
    { name: "Combat", icon: <Crosshair size={18} /> },
    { name: "Visuals", icon: <Eye size={18} /> },
    { name: "Exploits", icon: <Zap size={18} /> },
    { name: "Configs", icon: <Database size={18} /> },
    { name: "Settings", icon: <Settings size={18} /> },
  ];

  return (
    <main 
      className="relative w-full h-screen overflow-hidden flex items-center justify-center bg-black" 
      onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}
      style={{ cursor: "url('/cursor.cur'), auto" }}
    >
      {/* --- CINEMATIC PRELOADER --- */}
      <AnimatePresence>
        {isLoading && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.5, filter: "blur(20px)" }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="flex flex-col items-center gap-6"
            >
              <Image src="/logo-text.png" alt="7purge" width={200} height={50} className="object-contain" />
              <div className="w-64 h-1 bg-zinc-900 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 2, ease: "easeInOut" }}
                  className="h-full bg-zinc-300 shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                />
              </div>
              <span className="text-xs text-zinc-500 font-mono tracking-widest uppercase animate-pulse">
                Preparing Your Experience...
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <CyberDust />

      {/* CHARACTER SLIDES IN FROM LEFT */}
      <motion.div 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: isLoading ? -100 : 0, opacity: isLoading ? 0 : (productsOpen || requirementsOpen ? 0.15 : 0.8) }}
        transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }}
        className="absolute left-0 bottom-0 w-[50%] h-full z-0 pointer-events-none"
      >
        <Image src="/character.png" alt="Character" fill className="object-cover object-left-bottom [mask-image:linear-gradient(to_right,rgba(0,0,0,1)_40%,rgba(0,0,0,0))]" />
      </motion.div>

      {/* HOVER BLOOM */}
      <AnimatePresence>
        {hoveredProduct && productsOpen && (
          <motion.div
            key={hoveredProduct}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute left-0 bottom-0 w-[60%] h-full z-0 pointer-events-none"
            style={{
              background: "radial-gradient(circle at 30% 80%, rgba(255,255,255,0.08), transparent 60%)",
            }}
          />
        )}
      </AnimatePresence>

      {/* NAVBAR SPRINGS DOWN */}
      <motion.nav 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: isLoading ? -100 : 0, opacity: isLoading ? 0 : 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.4 }}
        className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-[200]"
      >
        <Image src="/logo-text.png" alt="7purge" width={165} height={41} className="object-contain" />
        <div className="flex gap-6 text-sm font-brand font-semibold tracking-widest text-muted uppercase">
          <button onMouseEnter={() => playSound('hover')} onClick={toggleRequirements} className={`hover:text-white transition-colors uppercase font-brand font-semibold tracking-widest text-sm focus:outline-none ${requirementsOpen ? 'text-white' : ''}`}>Requirements</button>
          <button onMouseEnter={() => playSound('hover')} onClick={toggleProducts} className={`hover:text-white transition-colors uppercase font-brand font-semibold tracking-widest text-sm focus:outline-none ${productsOpen ? 'text-white' : ''}`}>Products</button>
          <a href="#" onMouseEnter={() => playSound('hover')} onClick={() => playSound('tab')} className="hover:text-white transition-colors">Discord</a>
        </div>
      </motion.nav>

      {/* WRAPPER FOR 3D PANEL ENTRANCE */}
      <motion.div
        initial={{ opacity: 0, y: 100, scale: 0.85, rotateZ: -3 }}
        animate={{ 
          opacity: isLoading ? 0 : (productsOpen || requirementsOpen ? 0.05 : 1),
          y: isLoading ? 100 : (productsOpen || requirementsOpen ? 60 : 0),
          scale: isLoading ? 0.85 : (productsOpen || requirementsOpen ? 0.9 : 1),
          rotateZ: isLoading ? -3 : 0
        }}
        transition={{ type: "spring", stiffness: 70, damping: 15, delay: 0.5 }}
        className="relative ml-[32%] mt-12 z-10"
        style={{ pointerEvents: productsOpen || requirementsOpen ? "none" : "auto" }}
      >
        {/* ACTUAL 3D TILT PANEL */}
        <motion.div 
          drag dragMomentum={false}
          style={{ 
            rotateX, rotateY, x: translateX, y: translateY, transformStyle: "preserve-3d",
            background: `rgba(20, 20, 22, ${menuOpacity / 100})`, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.05)", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8)"
          }}
          className="rounded-2xl w-[900px] h-[480px] flex flex-col overflow-hidden"
        >
          <div className="w-full h-10 flex items-center justify-end px-4 gap-3 border-b border-border/50 bg-panel/50">
            <div className="w-3 h-3 rounded-full bg-zinc-600 hover:bg-zinc-400 cursor-pointer transition-colors" onMouseEnter={() => playSound('hover')} />
            <div className="w-3 h-3 rounded-full bg-zinc-600 hover:bg-zinc-400 cursor-pointer transition-colors" onMouseEnter={() => playSound('hover')} />
            <div className="w-3 h-3 rounded-full bg-zinc-600 hover:bg-red-500 cursor-pointer transition-colors" onMouseEnter={() => playSound('hover')} />
          </div>

          <div className="flex h-full">
            <aside className="w-56 border-r border-border/50 bg-panel/30 flex flex-col justify-between">
              <div>
                <div className="p-5 flex items-center gap-3">
                  <Image src="/logo-icon.png" alt="Icon" width={24} height={24} className="object-contain" />
                  <span className="font-brand font-bold text-lg tracking-widest text-zinc-200">7PURGE</span>
                </div>

                <div className="px-3 flex flex-col gap-1">
                  {navItems.map((item) => (
                    <button 
                      key={item.name} onMouseEnter={() => playSound('hover')}
                      onClick={() => { playSound('tab'); setActiveTab(item.name); }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all font-medium text-sm focus:outline-none ${activeTab === item.name ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                    >
                      {item.icon} {item.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 m-3 rounded-xl bg-white/5 border border-white/5 flex items-center gap-3" onMouseEnter={() => playSound('hover')}>
                <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                  <span className="text-xs font-bold text-zinc-400">T</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-200">Try</p>
                  <p className="text-xs text-muted">Premium</p>
                </div>
              </div>
            </aside>

            <main className="flex-1 p-5 bg-gradient-to-br from-transparent to-panel/50 overflow-y-auto">
              <div className="flex justify-end mb-4">
                <div className="px-3 py-1 rounded-full border border-border bg-panel text-[11px] font-medium text-silver flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" /> Connected
                </div>
              </div>

              {/* COMBAT */}
              {activeTab === "Combat" && (
                <div className="space-y-4">
                  <section>
                    <SectionHeader title="Aim Assist" icon={<Crosshair size={16} />} />
                    <ToggleRow label="Aim Assist" defaultActive={true} addToast={addToast} />
                    <ToggleRow label="Always enabled" addToast={addToast} />
                    <ToggleRow label="Aim closest target" addToast={addToast} />
                    <div className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2">
                      <span className="text-sm text-zinc-400">Aim Assist Keybind</span>
                      <button onMouseEnter={() => playSound('hover')} onClick={() => { playSound('toggle'); setIsListening(true); }}
                        className={`px-3 py-1.5 bg-zinc-800 border rounded text-xs font-mono transition-all active:scale-95 focus:outline-none ${isListening ? 'border-white text-white animate-pulse' : 'border-zinc-700 text-zinc-300 hover:bg-zinc-700'}`}
                      >
                        {isListening ? "Listening..." : keybind}
                      </button>
                    </div>
                  </section>
                  <section>
                    <SectionHeader title="Detection Zone" icon={<Eye size={16} />} />
                    <ToggleRow label="FOV" defaultActive={true} addToast={addToast} />
                    <ToggleRow label="Show FOV In OBS" defaultActive={true} addToast={addToast} />
                    <SelectRow label="FOV Style" options={["Circle", "Square", "Triangle"]} addToast={addToast} />
                    <ColorRow label="FOV Color" defaultColor="#8080ff" />
                    <SliderRow label="FOV Size" initialValue={320} min={0} max={640} unit="Size" addToast={addToast} />
                  </section>
                  <section>
                    <SectionHeader title="Humanizer" icon={<Shield size={16} />} />
                    <ToggleRow label="Enabled" addToast={addToast} />
                    <SliderRow label="Curve Strength" initialValue={40} min={0} max={100} addToast={addToast} />
                    <SliderRow label="Speed Variation" initialValue={35} min={0} max={100} addToast={addToast} />
                  </section>
                </div>
              )}

              {/* VISUALS */}
              {activeTab === "Visuals" && (
                <div className="space-y-4">
                  <section>
                    <SectionHeader title="Player ESP" icon={<Box size={16} />} />
                    <ToggleRow label="Box ESP" defaultActive={true} addToast={addToast} />
                    <SelectRow label="Box Style" options={["2D Flat", "3D Box", "Corner"]} addToast={addToast} />
                    <ToggleRow label="Skeleton" defaultActive={true} addToast={addToast} />
                    <ToggleRow label="Health Bar" defaultActive={true} addToast={addToast} />
                  </section>
                  <section>
                    <SectionHeader title="Colors & Styling" icon={<Palette size={16} />} />
                    <ColorRow label="Enemy Color" defaultColor="#ff0000" />
                    <ColorRow label="Visible Color" defaultColor="#ffffff" />
                  </section>
                </div>
              )}

              {/* EXPLOITS */}
              {activeTab === "Exploits" && (
                <div className="flex items-center justify-center h-[70%] text-muted text-sm font-medium tracking-wide">
                  Exploits settings coming soon.
                </div>
              )}

              {/* CONFIGS */}
              {activeTab === "Configs" && (
                <div className="space-y-4">
                  <section>
                    <SectionHeader title="Create Config" icon={<Plus size={16} />} />
                    <div className="flex gap-2">
                      <input type="text" placeholder="Enter config name..." value={newConfigName} onChange={(e) => setNewConfigName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleCreateConfig()} className="flex-1 bg-panel/80 border border-border/50 rounded-lg p-3 text-sm text-zinc-200 outline-none focus:border-zinc-500 transition-colors" />
                      <button onClick={handleCreateConfig} onMouseEnter={() => playSound('hover')} className="px-4 bg-zinc-200 hover:bg-white text-black font-semibold text-sm rounded-lg transition-colors active:scale-95">Create</button>
                    </div>
                  </section>
                  <section>
                    <SectionHeader title="Saved Configs" icon={<Database size={16} />} />
                    <div className="space-y-2">
                      {configs.map((cfg) => (
                        <div key={cfg.id} className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3">
                          <span className="text-sm text-zinc-300 font-medium">{cfg.name}</span>
                          <div className="flex items-center gap-2">
                            <button onClick={() => { playSound('toggle'); addToast(`Loaded ${cfg.name} config`); }} onMouseEnter={() => playSound('hover')} className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-400 hover:text-white transition-colors" title="Load"><FolderOpen size={16} /></button>
                            <button onClick={() => handleDeleteConfig(cfg.id, cfg.name)} onMouseEnter={() => playSound('hover')} className="p-2 bg-zinc-800 hover:bg-red-900/50 rounded text-zinc-400 hover:text-red-400 transition-colors" title="Delete"><Trash2 size={16} /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {/* SETTINGS */}
              {activeTab === "Settings" && (
                <div className="space-y-4">
                  <section>
                    <SectionHeader title="Interface" icon={<Settings size={16} />} />
                    <ToggleRow label="UI Sounds" defaultActive={true} addToast={addToast} onToggle={(val) => { globalSoundsEnabled = val; }} />
                    <SliderRow label="Menu Opacity" initialValue={menuOpacity} min={30} max={100} unit="%" addToast={addToast} onChange={(val) => setMenuOpacity(val)} />
                  </section>
                  <section>
                    <SectionHeader title="System" icon={<Shield size={16} />} />
                    <div className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2">
                      <span className="text-sm text-zinc-400">Menu Keybind</span>
                      <button onMouseEnter={() => playSound('hover')} onClick={() => { playSound('toggle'); setIsMenuListening(true); }}
                        className={`px-3 py-1.5 bg-zinc-800 border rounded text-xs font-mono transition-all active:scale-95 focus:outline-none ${isMenuListening ? 'border-white text-white animate-pulse' : 'border-zinc-700 text-zinc-300 hover:bg-zinc-700'}`}
                      >
                        {isMenuListening ? "Listening..." : menuKeybind}
                      </button>
                    </div>
                    <button onClick={() => window.location.reload()} onMouseEnter={() => playSound('hover')} className="w-full mt-4 flex items-center justify-center gap-2 bg-red-900/20 hover:bg-red-900/40 border border-red-900/50 text-red-400 font-semibold text-sm rounded-lg p-3 transition-colors active:scale-95">
                      <RotateCcw size={16} /> Reset to Defaults
                    </button>
                  </section>
                </div>
              )}
            </main>
          </div>
        </motion.div>
      </motion.div>

      {/* --- REQUIREMENTS OVERLAY (FIXED Z-INDEX & ANIMATION) --- */}
      <AnimatePresence>
        {requirementsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[250] bg-[#020202]"
          >
            {/* Background Art / Watermark */}
            <div className="absolute inset-0 pointer-events-none opacity-5 flex items-center justify-center overflow-hidden">
              <motion.div 
                initial={{ scale: 0.8, rotate: -5 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 2, ease: "easeOut" }}
                className="relative w-[120vw] h-[120vh]"
              >
                 <Image src="/logo-text.png" alt="bg" fill className="object-contain grayscale" />
              </motion.div>
            </div>
            
            {/* Scanlines */}
            <div className="absolute inset-0 pointer-events-none opacity-10" style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, #000 2px, #000 4px)" }} />

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full h-full flex flex-col justify-center px-24 max-w-7xl mx-auto z-10 overflow-y-auto py-24"
            >
              <button
                onClick={() => { playSound('toggle'); setRequirementsOpen(false); }}
                onMouseEnter={() => playSound('hover')}
                className="absolute top-8 right-8 text-zinc-600 hover:text-white transition-colors z-20"
              >
                <X size={24} />
              </button>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <Terminal size={16} className="text-zinc-500" />
                  <span className="text-[10px] font-mono tracking-[0.4em] text-zinc-500 uppercase">System Diagnostics</span>
                </div>
                <h1 className="font-brand font-black text-6xl tracking-tighter uppercase text-zinc-100 mb-12">
                  Hardware <span className="text-zinc-600">Manifest</span>
                </h1>
              </motion.div>

              <div className="grid grid-cols-2 gap-x-24 gap-y-12">
                {/* CPU */}
                <motion.div 
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
                  className="group"
                >
                  <div className="flex items-center gap-3 mb-3 border-b border-zinc-800 pb-2">
                    <Cpu size={16} className="text-zinc-600 group-hover:text-white transition-colors" />
                    <span className="text-xs font-mono tracking-widest text-zinc-400 uppercase group-hover:text-white transition-colors">Processor</span>
                  </div>
                  <p className="font-mono text-sm text-zinc-500 group-hover:text-zinc-300 transition-colors mb-2">Intel Core i5-8400 / Ryzen 5 2600</p>
                  <div className="w-full h-1 bg-zinc-900 overflow-hidden">
                     <motion.div initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ delay: 0.5, duration: 1 }} className="h-full bg-zinc-700" />
                  </div>
                </motion.div>

                {/* RAM */}
                <motion.div 
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
                  className="group"
                >
                  <div className="flex items-center gap-3 mb-3 border-b border-zinc-800 pb-2">
                    <HardDrive size={16} className="text-zinc-600 group-hover:text-white transition-colors" />
                    <span className="text-xs font-mono tracking-widest text-zinc-400 uppercase group-hover:text-white transition-colors">Memory</span>
                  </div>
                  <p className="font-mono text-sm text-zinc-500 group-hover:text-zinc-300 transition-colors mb-2">8 GB DDR4 Minimum</p>
                  <div className="w-full h-1 bg-zinc-900 overflow-hidden">
                     <motion.div initial={{ width: 0 }} animate={{ width: "80%" }} transition={{ delay: 0.55, duration: 1 }} className="h-full bg-zinc-700" />
                  </div>
                </motion.div>

                {/* GPU */}
                <motion.div 
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
                  className="group"
                >
                  <div className="flex items-center gap-3 mb-3 border-b border-zinc-800 pb-2">
                    <Monitor size={16} className="text-zinc-600 group-hover:text-white transition-colors" />
                    <span className="text-xs font-mono tracking-widest text-zinc-400 uppercase group-hover:text-white transition-colors">Graphics</span>
                  </div>
                  <p className="font-mono text-sm text-zinc-500 group-hover:text-zinc-300 transition-colors mb-2">GTX 1060 / RX 580 (DirectX 11+)</p>
                  <div className="w-full h-1 bg-zinc-900 overflow-hidden">
                     <motion.div initial={{ width: 0 }} animate={{ width: "90%" }} transition={{ delay: 0.6, duration: 1 }} className="h-full bg-zinc-700" />
                  </div>
                </motion.div>

                {/* OS */}
                <motion.div 
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 }}
                  className="group"
                >
                  <div className="flex items-center gap-3 mb-3 border-b border-zinc-800 pb-2">
                    <Shield size={16} className="text-zinc-600 group-hover:text-white transition-colors" />
                    <span className="text-xs font-mono tracking-widest text-zinc-400 uppercase group-hover:text-white transition-colors">Environment</span>
                  </div>
                  <p className="font-mono text-sm text-zinc-500 group-hover:text-zinc-300 transition-colors mb-2">Windows 10 / 11 (64-bit)</p>
                  <div className="w-full h-1 bg-zinc-900 overflow-hidden">
                     <motion.div initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ delay: 0.65, duration: 1 }} className="h-full bg-zinc-700" />
                  </div>
                </motion.div>
              </div>

              {/* --- 7PURGE SPOOFER PRESENTATION BLOCK --- */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="mt-16 border border-zinc-800/50 bg-[#050505] p-8 relative overflow-hidden group hover:border-zinc-700/50 transition-colors"
              >
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Fingerprint size={120} className="text-white" />
                </div>
                
                <div className="flex items-start justify-between relative z-10">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Lock size={14} className="text-emerald-400" />
                      <span className="text-[10px] font-mono tracking-[0.3em] text-emerald-400 uppercase">Stable Build</span>
                    </div>
                    <h2 className="font-brand font-black text-3xl tracking-tighter uppercase text-white">7purge Spoofer</h2>
                    <p className="text-xs text-zinc-500 font-mono mt-2 tracking-wider">Permanent hardware clean. Vanguard, EAC, BE, VAC safe.</p>
                  </div>
                  <button
                    onClick={() => { playSound('tab'); setRequirementsOpen(false); setProductsOpen(true); }}
                    onMouseEnter={() => playSound('hover')}
                    className="px-6 py-3 border border-zinc-700 hover:border-white text-zinc-400 hover:text-white font-mono text-[10px] tracking-[0.2em] uppercase transition-colors mt-2"
                  >
                    View Product
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-4 mt-8 relative z-10">
                  <div className="border-l border-zinc-800 pl-3">
                    <p className="text-[10px] text-zinc-600 font-mono mb-1">DISK</p>
                    <p className="text-xs text-zinc-300 font-mono">Serial + Volume</p>
                  </div>
                  <div className="border-l border-zinc-800 pl-3">
                    <p className="text-[10px] text-zinc-600 font-mono mb-1">MAC</p>
                    <p className="text-xs text-zinc-300 font-mono">All Adapters</p>
                  </div>
                  <div className="border-l border-zinc-800 pl-3">
                    <p className="text-[10px] text-zinc-600 font-mono mb-1">SMBIOS</p>
                    <p className="text-xs text-zinc-300 font-mono">UUID + Serial</p>
                  </div>
                  <div className="border-l border-zinc-800 pl-3">
                    <p className="text-[10px] text-zinc-600 font-mono mb-1">TRACE</p>
                    <p className="text-xs text-zinc-300 font-mono">Registry Clean</p>
                  </div>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
                className="mt-12 flex items-center justify-between border-t border-zinc-900 pt-6"
              >
                <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest">
                  Anti-cheat bypass requires Secure Boot / TPM 2.0 disabled.
                </p>
                <p className="text-[10px] font-mono text-zinc-700 uppercase tracking-widest">
                  // End of manifest
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- PRODUCT STRIP --- */}
      <AnimatePresence>
        {productsOpen && (
          <motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ type: "spring", stiffness: 80, damping: 18 }}
            className="absolute bottom-16 left-0 w-full z-[250] px-12"
          >
            <div className="flex items-end justify-center gap-10">
              {PRODUCTS.map((p, i) => (
                <motion.button
                  key={p.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.06 }}
                  onMouseEnter={() => { playSound('hover'); setHoveredProduct(p.id); }}
                  onMouseLeave={() => setHoveredProduct(null)}
                  onClick={() => { playSound('tab'); setSelectedProduct(p); }}
                  className="group flex flex-col items-center gap-1 focus:outline-none"
                >
                  <span className={`text-[10px] font-mono tracking-[0.3em] uppercase transition-opacity duration-300 ${hoveredProduct === p.id ? 'opacity-100' : 'opacity-0'} ${p.tagColor}`}>
                    {p.tag}
                  </span>
                  <span className={`font-brand font-bold text-xl tracking-widest uppercase transition-all duration-300 ${hoveredProduct === p.id ? 'text-white scale-105' : 'text-zinc-700'}`}>
                    {p.name}
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- DOSSIER OVERLAY --- */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[300] bg-black/95 backdrop-blur-md"
            onClick={() => setSelectedProduct(null)}
          >
            <motion.div
              initial={{ clipPath: "inset(0 0 0 100%)" }}
              animate={{ clipPath: "inset(0 0 0 0%)" }}
              exit={{ clipPath: "inset(0 0 0 100%)" }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-0 h-full w-full max-w-[560px] bg-[#050505] border-l border-zinc-800/60 p-12 flex flex-col shadow-[-20px_0_60px_rgba(0,0,0,0.9)] overflow-hidden"
            >
              {/* Dark background texture */}
              <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: "radial-gradient(circle at 100% 0%, #111 0%, transparent 70%)" }} />

              <button
                onClick={() => { playSound('toggle'); setSelectedProduct(null); }}
                onMouseEnter={() => playSound('hover')}
                className="absolute top-8 right-8 text-zinc-600 hover:text-white transition-colors z-20"
              >
                <X size={20} />
              </button>

              <div className="relative z-10 flex flex-col gap-1">
                <motion.span 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className={`text-[10px] font-mono tracking-[0.4em] uppercase ${selectedProduct.tagColor}`}
                >
                  {selectedProduct.tag}
                </motion.span>
                <motion.h2 
                  initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.35, duration: 0.5 }}
                  className="font-brand font-black text-5xl tracking-tighter uppercase text-zinc-100 mt-2 drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                >
                  {selectedProduct.name}
                </motion.h2>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.45 }}
                  className="text-xs text-zinc-500 font-mono mt-3 tracking-wider uppercase"
                >
                  {selectedProduct.line}
                </motion.p>
              </div>

              <motion.div 
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.5, duration: 0.6, ease: "circOut" }}
                className="h-px w-full bg-gradient-to-r from-zinc-800 to-transparent my-8 origin-left" 
              />

              <div className="relative z-10 flex flex-col gap-1">
                {selectedProduct.features.map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 20, filter: "blur(2px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    transition={{ delay: 0.55 + i * 0.05, duration: 0.4 }}
                    className="group flex items-center gap-4 py-2.5 border-b border-zinc-900/50 last:border-0 hover:bg-white/[0.02] transition-colors cursor-default"
                  >
                    <span className="text-zinc-700 font-mono text-xs group-hover:text-zinc-300 transition-colors">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm text-zinc-400 font-mono tracking-wide group-hover:text-white transition-colors group-hover:translate-x-1 duration-300">
                      {f}
                    </span>
                  </motion.div>
                ))}
              </div>

              <motion.div 
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.7, duration: 0.6, ease: "circOut" }}
                className="h-px w-full bg-zinc-900 my-8 origin-left" 
              />

              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="relative z-10 text-[10px] text-zinc-600 font-mono leading-relaxed uppercase tracking-widest"
              >
                {selectedProduct.notes}
              </motion.p>

              <div className="mt-auto pt-8 relative z-10">
                <button
                  onClick={() => { playSound('tab'); window.open("https://discord.gg/", "_blank"); }}
                  onMouseEnter={() => playSound('hover')}
                  className="group flex items-center gap-4 text-zinc-500 hover:text-white transition-colors"
                >
                  <span className="text-xs font-mono tracking-[0.3em] uppercase">Acquire via Discord</span>
                  <span className="w-12 h-px bg-zinc-800 group-hover:bg-white transition-all duration-500" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-6 right-6 z-[400] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div key={toast.id} initial={{ opacity: 0, x: 20, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 10, scale: 0.95 }} className="bg-[#18181b]/90 border border-zinc-800 text-zinc-200 text-[11px] font-medium px-3 py-2 rounded-md shadow-lg flex items-center gap-2 backdrop-blur-md">
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-200 shadow-[0_0_6px_rgba(255,255,255,0.8)]" /> {toast.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </main>
  );
}
