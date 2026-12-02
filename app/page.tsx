"use client";

import { useState, useEffect, useCallback, ReactNode, MouseEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { Crosshair, Eye, Settings, Shield, Database, Zap, Box, Palette, Plus, Trash2, FolderOpen, RotateCcw, X } from "lucide-react";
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
];

// --- DIAGNOSTIC DATA ---
interface DiagNode {
  id: string;
  code: string;
  spec: string;
  status: "PASSED" | "WARNING" | "REQUIRED";
}

const DIAG_NODES: DiagNode[] = [
  { id: "n1", code: "01 / Processor", spec: "Intel Core i5-8400 / Ryzen 5 2600", status: "PASSED" },
  { id: "n2", code: "02 / Memory", spec: "8 GB DDR4 Minimum", status: "PASSED" },
  { id: "n3", code: "03 / Graphics", spec: "GTX 1060 / RX 580 (DX11+)", status: "PASSED" },
  { id: "n4", code: "04 / OS Version", spec: "Windows 10 / 11 (64-bit)", status: "WARNING" },
  { id: "n5", code: "05 / Hypervisor", spec: "HYPER-V / VBS Disabled", status: "REQUIRED" },
  { id: "n6", code: "06 / Driver Path", spec: "Ring-0 Manual Map", status: "REQUIRED" },
];

const statusColor = (s: DiagNode["status"]) => {
  if (s === "PASSED") return "text-zinc-500 group-hover:text-emerald-400";
  if (s === "WARNING") return "text-zinc-500 group-hover:text-yellow-400";
  return "text-zinc-500 group-hover:text-red-500";
};

// --- COMPONENTS ---

const SectionHeader = ({ title, icon }: { title: string, icon: ReactNode }) => (
  <div className="flex items-center gap-3 mb-4 border-b border-white/[0.04] pb-2">
    <span className="text-zinc-500">{icon}</span>
    <h3 className="text-[11px] font-mono font-bold tracking-[0.2em] text-zinc-300 uppercase">{title}</h3>
  </div>
);

const ToggleRow = ({ label, defaultActive = false, addToast, onToggle }: { label: string, defaultActive?: boolean, addToast: (m: string) => void, onToggle?: (val: boolean) => void }) => {
  const [isActive, setIsActive] = useState(defaultActive);
  return (
    <div
      className="group flex items-center justify-between border-b border-white/[0.03] py-3.5 px-2 hover:bg-white/[0.02] transition-colors cursor-pointer"
      onMouseEnter={() => playSound('hover')}
      onClick={() => {
        playSound('toggle');
        setIsActive(!isActive);
        addToast(`${label} ${!isActive ? 'Enabled' : 'Disabled'}`);
        if (onToggle) onToggle(!isActive);
      }}
    >
      <span className="text-xs font-mono text-zinc-400 group-hover:text-white transition-colors">{label}</span>
      <button className={`w-10 h-5 rounded-full relative transition-colors focus:outline-none ${isActive ? 'bg-white' : 'bg-zinc-800'}`}>
        <div className={`w-3.5 h-3.5 rounded-full absolute top-[3px] transition-transform ${isActive ? 'right-[3px] bg-black shadow-[0_0_10px_rgba(255,255,255,0.8)]' : 'left-[3px] bg-zinc-500'}`} />
      </button>
    </div>
  );
};

const SliderRow = ({ label, initialValue, min = 0, max = 100, unit = "", addToast, onChange }: { label: string, initialValue: number, min?: number, max?: number, unit?: string, addToast: (m: string) => void, onChange?: (val: number) => void }) => {
  const [val, setVal] = useState(initialValue);
  const percentage = ((val - min) / (max - min)) * 100;

  return (
    <div
      className="border-b border-white/[0.03] py-4 px-2 flex flex-col gap-3"
      onMouseEnter={() => playSound('hover')}
    >
      <div className="flex justify-between items-center">
        <span className="text-xs font-mono text-zinc-400">{label}</span>
        <span className="text-[10px] font-mono tracking-wider text-zinc-500">{val} {unit}</span>
      </div>
      <div className="relative w-full h-1 bg-zinc-900 rounded-full flex items-center">
        <div className="absolute top-0 left-0 h-full bg-zinc-300 rounded-full pointer-events-none shadow-[0_0_8px_rgba(255,255,255,0.4)]" style={{ width: `${percentage}%` }}></div>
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
        <div className="absolute w-2.5 h-2.5 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)] pointer-events-none transition-transform" style={{ left: `calc(${percentage}% - 5px)` }} />
      </div>
    </div>
  );
};

const SelectRow = ({ label, options, addToast }: { label: string, options: string[], addToast: (m: string) => void }) => {
  const [selected, setSelected] = useState(options[0]);
  return (
    <div className="group flex items-center justify-between border-b border-white/[0.03] py-3.5 px-2 hover:bg-white/[0.02] transition-colors" onMouseEnter={() => playSound('hover')}>
      <span className="text-xs font-mono text-zinc-400 group-hover:text-white transition-colors">{label}</span>
      <select value={selected} onChange={(e) => { playSound('toggle'); setSelected(e.target.value); addToast(`${label} changed to ${e.target.value}`); }} className="px-2 py-1 bg-transparent border border-white/10 rounded text-[10px] font-mono tracking-widest text-zinc-300 outline-none cursor-pointer hover:border-white/30 transition-colors uppercase appearance-none text-right">
        {options.map(opt => <option key={opt} value={opt} className="bg-black text-white">{opt}</option>)}
      </select>
    </div>
  );
};

const ColorRow = ({ label, defaultColor }: { label: string, defaultColor: string }) => (
  <div className="group flex items-center justify-between border-b border-white/[0.03] py-3.5 px-2 hover:bg-white/[0.02] transition-colors" onMouseEnter={() => playSound('hover')}>
    <span className="text-xs font-mono text-zinc-400 group-hover:text-white transition-colors">{label}</span>
    <input type="color" defaultValue={defaultColor} className="w-6 h-4 rounded border border-white/20 bg-transparent cursor-pointer" />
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

  const [productsOpen, setProductsOpen] = useState(false);
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [requirementsOpen, setRequirementsOpen] = useState(false);

  // Smooth parallax for Requirements
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rxS = useSpring(rx, { stiffness: 100, damping: 25 });
  const ryS = useSpring(ry, { stiffness: 100, damping: 25 });
  const reqParX = useTransform(rxS, [-0.5, 0.5], ["-12px", "12px"]);
  const reqParY = useTransform(ryS, [-0.5, 0.5], ["-12px", "12px"]);

  const handleReqMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    rx.set((e.clientX - r.left) / r.width - 0.5);
    ry.set((e.clientY - r.top) / r.height - 0.5);
  };
  const handleReqMouseLeave = () => { rx.set(0); ry.set(0); };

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

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["12deg", "-12deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-12deg", "12deg"]);
  const translateX = useTransform(mouseXSpring, [-0.5, 0.5], ["-10px", "10px"]);
  const translateY = useTransform(mouseYSpring, [-0.5, 0.5], ["-10px", "10px"]);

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
    { name: "Combat", icon: <Crosshair size={16} /> },
    { name: "Visuals", icon: <Eye size={16} /> },
    { name: "Exploits", icon: <Zap size={16} /> },
    { name: "Configs", icon: <Database size={16} /> },
    { name: "Settings", icon: <Settings size={16} /> },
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
        {/* ACTUAL 3D TILT PANEL - MAXIMIZED */}
        <motion.div
          drag dragMomentum={false}
          style={{
            rotateX, rotateY, x: translateX, y: translateY, transformStyle: "preserve-3d",
            background: `linear-gradient(135deg, rgba(15,15,18,${menuOpacity / 100}) 0%, rgba(5,5,5,${menuOpacity / 100}) 100%)`,
            backdropFilter: "blur(30px)", WebkitBackdropFilter: "blur(30px)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            boxShadow: "0 40px 80px -20px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,255,255,0.1)"
          }}
          className="rounded-2xl w-[1050px] h-[620px] flex flex-col overflow-hidden relative"
        >
          {/* Subtle inner grid texture */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.02]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

          {/* Top Window Bar */}
          <div className="w-full h-12 flex items-center justify-between px-5 border-b border-white/[0.05] bg-black/20 relative z-10">
            <div className="flex gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-800 border border-zinc-700 hover:bg-zinc-600 transition-colors cursor-pointer" onMouseEnter={() => playSound('hover')} />
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-800 border border-zinc-700 hover:bg-zinc-600 transition-colors cursor-pointer" onMouseEnter={() => playSound('hover')} />
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-800 border border-zinc-700 hover:bg-red-500 hover:border-red-400 transition-colors cursor-pointer" onMouseEnter={() => playSound('hover')} />
            </div>
            <span className="text-[9px] font-mono tracking-[0.4em] text-zinc-600 uppercase pointer-events-none">7purge_client.exe</span>
            <div className="w-12" />
          </div>

          <div className="flex h-full relative z-10">
            {/* SIDEBAR */}
            <aside className="w-64 border-r border-white/[0.04] bg-black/20 flex flex-col justify-between py-6">
              <div>
                <div className="px-6 flex items-center gap-3 mb-8">
                  <Image src="/logo-icon.png" alt="Icon" width={28} height={28} className="object-contain" />
                  <span className="font-brand font-black text-xl tracking-[0.2em] text-white">7PURGE</span>
                </div>

                <div className="flex flex-col gap-1 px-3">
                  {navItems.map((item) => (
                    <button
                      key={item.name} onMouseEnter={() => playSound('hover')}
                      onClick={() => { playSound('tab'); setActiveTab(item.name); }}
                      className={`relative group w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all font-mono text-[11px] tracking-[0.15em] uppercase focus:outline-none ${activeTab === item.name ? 'text-white bg-white/[0.05]' : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.02]'}`}
                    >
                      {activeTab === item.name && (
                        <motion.div layoutId="activeTab" className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-6 bg-white shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
                      )}
                      {item.icon} {item.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Premium Box */}
              <div className="mx-6 p-4 rounded-xl bg-gradient-to-b from-white/[0.05] to-transparent border border-white/[0.05] relative overflow-hidden group" onMouseEnter={() => playSound('hover')}>
                <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 blur-2xl group-hover:bg-white/10 transition-colors" />
                <div className="flex items-center gap-3 relative z-10">
                  <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-inner">
                    <span className="text-xs font-bold text-zinc-400 font-mono">T</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-200 font-mono tracking-wider">TRY</p>
                    <p className="text-[9px] text-zinc-500 font-mono tracking-widest uppercase">Premium</p>
                  </div>
                </div>
              </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <main className="flex-1 px-10 py-6 bg-gradient-to-br from-transparent to-black/50 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-brand font-black tracking-widest text-white uppercase">{activeTab}</h2>
                <div className="px-4 py-1.5 rounded-full border border-white/[0.05] bg-black/40 text-[9px] font-mono font-medium tracking-[0.2em] text-zinc-400 flex items-center gap-2 backdrop-blur-md shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" /> CONNECTED
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-8"
                >
                  {/* COMBAT */}
                  {activeTab === "Combat" && (
                    <>
                      <section>
                        <SectionHeader title="Aim Assist" icon={<Crosshair size={14} />} />
                        <ToggleRow label="Aim Assist" defaultActive={true} addToast={addToast} />
                        <ToggleRow label="Always enabled" addToast={addToast} />
                        <ToggleRow label="Aim closest target" addToast={addToast} />
                        <div className="flex items-center justify-between border-b border-white/[0.03] py-3.5 px-2">
                          <span className="text-xs font-mono text-zinc-400">Aim Assist Keybind</span>
                          <button onMouseEnter={() => playSound('hover')} onClick={() => { playSound('toggle'); setIsListening(true); }}
                            className={`px-4 py-1.5 bg-black/50 border rounded text-[10px] font-mono tracking-widest transition-all focus:outline-none ${isListening ? 'border-white text-white animate-pulse' : 'border-white/10 text-zinc-300 hover:border-white/30'}`}
                          >
                            {isListening ? "LISTENING..." : keybind}
                          </button>
                        </div>
                      </section>
                      <section>
                        <SectionHeader title="Detection Zone" icon={<Eye size={14} />} />
                        <ToggleRow label="FOV" defaultActive={true} addToast={addToast} />
                        <ToggleRow label="Show FOV In OBS" defaultActive={true} addToast={addToast} />
                        <SelectRow label="FOV Style" options={["Circle", "Square", "Triangle"]} addToast={addToast} />
                        <ColorRow label="FOV Color" defaultColor="#8080ff" />
                        <SliderRow label="FOV Size" initialValue={320} min={0} max={640} unit="Size" addToast={addToast} />
                      </section>
                      <section>
                        <SectionHeader title="Humanizer" icon={<Shield size={14} />} />
                        <ToggleRow label="Enabled" addToast={addToast} />
                        <SliderRow label="Curve Strength" initialValue={40} min={0} max={100} addToast={addToast} />
                        <SliderRow label="Speed Variation" initialValue={35} min={0} max={100} addToast={addToast} />
                      </section>
                    </>
                  )}

                  {/* VISUALS */}
                  {activeTab === "Visuals" && (
                    <>
                      <section>
                        <SectionHeader title="Player ESP" icon={<Box size={14} />} />
                        <ToggleRow label="Box ESP" defaultActive={true} addToast={addToast} />
                        <SelectRow label="Box Style" options={["2D Flat", "3D Box", "Corner"]} addToast={addToast} />
                        <ToggleRow label="Skeleton" defaultActive={true} addToast={addToast} />
                        <ToggleRow label="Health Bar" defaultActive={true} addToast={addToast} />
                      </section>
                      <section>
                        <SectionHeader title="Colors & Styling" icon={<Palette size={14} />} />
                        <ColorRow label="Enemy Color" defaultColor="#ff0000" />
                        <ColorRow label="Visible Color" defaultColor="#ffffff" />
                      </section>
                    </>
                  )}

                  {/* EXPLOITS */}
                  {activeTab === "Exploits" && (
                    <div className="flex items-center justify-center h-[50%] text-zinc-600 text-[10px] font-mono tracking-[0.3em] uppercase">
                      Module currently in development
                    </div>
                  )}

                  {/* CONFIGS */}
                  {activeTab === "Configs" && (
                    <>
                      <section>
                        <SectionHeader title="Create Config" icon={<Plus size={14} />} />
                        <div className="flex gap-2 px-2">
                          <input type="text" placeholder="ENTER CONFIG NAME..." value={newConfigName} onChange={(e) => setNewConfigName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleCreateConfig()} className="flex-1 bg-black/40 border border-white/10 rounded-lg p-3 text-[11px] font-mono tracking-wider text-white placeholder:text-zinc-700 outline-none focus:border-white/30 transition-colors" />
                          <button onClick={handleCreateConfig} onMouseEnter={() => playSound('hover')} className="px-6 bg-white hover:bg-zinc-200 text-black font-bold font-mono text-[10px] tracking-widest rounded-lg transition-colors active:scale-95">CREATE</button>
                        </div>
                      </section>
                      <section>
                        <SectionHeader title="Saved Configs" icon={<Database size={14} />} />
                        <div className="space-y-1">
                          {configs.map((cfg) => (
                            <div key={cfg.id} className="flex items-center justify-between border-b border-white/[0.03] p-3 hover:bg-white/[0.02] transition-colors group">
                              <span className="text-xs font-mono tracking-widest text-zinc-300 uppercase">{cfg.name}</span>
                              <div className="flex items-center gap-3">
                                <button onClick={() => { playSound('toggle'); addToast(`Loaded ${cfg.name} config`); }} onMouseEnter={() => playSound('hover')} className="text-zinc-600 hover:text-white transition-colors" title="Load"><FolderOpen size={16} /></button>
                                <button onClick={() => handleDeleteConfig(cfg.id, cfg.name)} onMouseEnter={() => playSound('hover')} className="text-zinc-600 hover:text-red-500 transition-colors" title="Delete"><Trash2 size={16} /></button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    </>
                  )}

                  {/* SETTINGS */}
                  {activeTab === "Settings" && (
                    <>
                      <section>
                        <SectionHeader title="Interface" icon={<Settings size={14} />} />
                        <ToggleRow label="UI Sounds" defaultActive={true} addToast={addToast} onToggle={(val) => { globalSoundsEnabled = val; }} />
                        <SliderRow label="Menu Opacity" initialValue={menuOpacity} min={30} max={100} unit="%" addToast={addToast} onChange={(val) => setMenuOpacity(val)} />
                      </section>
                      <section>
                        <SectionHeader title="System" icon={<Shield size={14} />} />
                        <div className="flex items-center justify-between border-b border-white/[0.03] py-3.5 px-2">
                          <span className="text-xs font-mono text-zinc-400">Menu Keybind</span>
                          <button onMouseEnter={() => playSound('hover')} onClick={() => { playSound('toggle'); setIsMenuListening(true); }}
                            className={`px-4 py-1.5 bg-black/50 border rounded text-[10px] font-mono tracking-widest transition-all focus:outline-none ${isMenuListening ? 'border-white text-white animate-pulse' : 'border-white/10 text-zinc-300 hover:border-white/30'}`}
                          >
                            {isMenuListening ? "LISTENING..." : menuKeybind}
                          </button>
                        </div>
                        <button onClick={() => window.location.reload()} onMouseEnter={() => playSound('hover')} className="w-full mt-6 flex items-center justify-center gap-2 bg-transparent hover:bg-red-950/30 border border-red-900/30 hover:border-red-900/60 text-red-500/70 hover:text-red-400 font-bold font-mono tracking-widest text-[10px] rounded-lg p-3 transition-colors active:scale-95">
                          <RotateCcw size={14} /> RESET TO DEFAULTS
                        </button>
                      </section>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </motion.div>
      </motion.div>

      {/* --- REQUIREMENTS : BRUTALIST GRID --- */}
      <AnimatePresence>
        {requirementsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onMouseMove={handleReqMouseMove}
            onMouseLeave={handleReqMouseLeave}
            className="fixed inset-0 z-[250] bg-[#000000] overflow-hidden isolate"
          >
            {/* THE ENTITY — Massive Background, Shifted Up */}
            <div className="absolute right-0 top-0 w-[60vw] h-full z-0 pointer-events-none overflow-hidden">
              <motion.div
                style={{ x: reqParX, y: reqParY }}
                className="absolute inset-0"
              >
                <Image
                  src="/req-entity.png"
                  alt="Entity"
                  fill
                  className="object-cover object-[60%_20%] mix-blend-lighten opacity-90"
                  style={{
                    maskImage: "linear-gradient(to left, black 40%, transparent 100%), linear-gradient(to top, black 60%, transparent 100%)",
                    WebkitMaskImage: "linear-gradient(to left, black 40%, transparent 100%), linear-gradient(to top, black 60%, transparent 100%)",
                    maskComposite: "intersect",
                    WebkitMaskComposite: "source-in"
                  }}
                  priority
                />
              </motion.div>
            </div>

            {/* Close button */}
            <button
              onClick={() => { playSound('toggle'); setRequirementsOpen(false); }}
              onMouseEnter={() => playSound('hover')}
              className="absolute top-8 right-10 z-40 text-zinc-500 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>

            {/* MAIN CONTENT — 2-Column Grid */}
            <motion.div
              style={{ x: reqParX, y: reqParY }}
              className="relative z-30 w-full h-full flex flex-col justify-center pointer-events-none pl-12 md:pl-32 pr-12"
            >
              <div className="w-full max-w-[60%] pointer-events-auto">
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
                  className="mb-16"
                >
                  <h2 className="text-[10px] font-mono tracking-[0.4em] text-zinc-500 uppercase mb-4">
                    System Requirements
                  </h2>
                  <h1 className="font-brand font-black text-6xl md:text-8xl tracking-tighter uppercase text-white leading-none">
                    HARDWARE<br />
                    <span className="text-zinc-700">MINIMUMS</span>
                  </h1>
                </motion.div>

                {/* Data Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                  {DIAG_NODES.map((n, i) => (
                    <motion.div
                      key={n.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + i * 0.08, duration: 0.5 }}
                      onMouseEnter={() => playSound('hover')}
                      className="group relative flex flex-col border-l border-zinc-800/80 pl-6 py-1"
                    >
                      <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      
                      <span className="font-mono text-[9px] tracking-[0.3em] text-zinc-500 uppercase mb-2 group-hover:text-zinc-300 transition-colors">
                        {n.code}
                      </span>
                      <span className="font-brand font-bold text-xl text-zinc-200 group-hover:text-white transition-colors uppercase">
                        {n.spec}
                      </span>
                      <span className={`mt-2 font-mono text-[9px] tracking-[0.2em] uppercase transition-colors ${statusColor(n.status)}`}>
                        STATUS: {n.status}
                      </span>
                    </motion.div>
                  ))}
                </div>

                {/* Footer Warning */}
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
                  className="mt-16 flex items-start gap-4 max-w-lg border-t border-zinc-800/80 pt-6"
                >
                  <Shield size={16} className="text-zinc-600 shrink-0 mt-0.5" />
                  <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest leading-relaxed">
                    Secure Boot, TPM 2.0, and HVCI must be disabled prior to installation. Kernel anti-cheat must not be active.
                  </p>
                </motion.div>

              </div>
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
