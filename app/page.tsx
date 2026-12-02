"use client";

import { useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Crosshair, Eye, Settings, Shield, Database, Zap, Box, Palette, Globe, Save, RotateCcw, Play } from "lucide-react";
import Image from "next/image";

export default function Home() {
  const [activeTab, setActiveTab] = useState("Combat");
  const [newConfigName, setNewConfigName] = useState("");
  const [configs, setConfigs] = useState(["Default", "Legit", "Rage"]);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["22deg", "-22deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-22deg", "22deg"]);
  const translateX = useTransform(mouseXSpring, [-0.5, 0.5], ["-15px", "15px"]);
  const translateY = useTransform(mouseYSpring, [-0.5, 0.5], ["-15px", "15px"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handleSaveConfig = () => {
    if (newConfigName.trim() && !configs.includes(newConfigName.trim())) {
      setConfigs([...configs, newConfigName.trim()]);
      setNewConfigName("");
    }
  };

  const handleReset = () => {
    setConfigs(["Default"]);
    setNewConfigName("");
  };

  const navItems = [
    { name: "Combat", icon: <Crosshair size={18} /> },
    { name: "Visuals", icon: <Eye size={18} /> },
    { name: "Exploits", icon: <Zap size={18} /> },
    { name: "Configs", icon: <Database size={18} /> },
    { name: "Settings", icon: <Settings size={18} /> },
  ];

  const SectionHeader = ({ title, icon }: { title: string, icon: React.ReactNode }) => (
    <h3 className="text-sm font-semibold text-zinc-200 mb-3 flex items-center gap-2">
      <span className="text-accent">{icon}</span> {title}
    </h3>
  );

  const ToggleRow = ({ label, defaultActive = false }: { label: string, defaultActive?: boolean }) => {
    const [isActive, setIsActive] = useState(defaultActive);
    return (
      <div className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2">
        <span className="text-sm text-zinc-400">{label}</span>
        <button 
          onClick={() => setIsActive(!isActive)}
          className={`w-10 h-5 rounded-full relative transition-colors focus:outline-none ${isActive ? 'bg-accent' : 'bg-zinc-700'}`}
        >
          <div className={`w-4 h-4 rounded-full bg-panel absolute top-0.5 transition-transform ${isActive ? 'right-0.5' : 'left-0.5'}`} />
        </button>
      </div>
    );
  };

  const SliderRow = ({ label, initialValue, min = 0, max = 100, unit = "" }: { label: string, initialValue: number, min?: number, max?: number, unit?: string }) => {
    const [val, setVal] = useState(initialValue);
    const percentage = ((val - min) / (max - min)) * 100;
    
    return (
      <div className="bg-panel/80 border border-border/50 rounded-lg p-3 mb-2 flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-zinc-400">{label}</span>
          <span className="text-xs font-mono text-zinc-300">{val} {unit}</span>
        </div>
        <div className="relative w-full h-1.5 bg-zinc-800 rounded-full flex items-center">
          <div className="absolute top-0 left-0 h-full bg-accent rounded-full pointer-events-none" style={{ width: `${percentage}%` }}></div>
          <input 
            type="range" 
            min={min} 
            max={max} 
            value={val} 
            onChange={(e) => setVal(Number(e.target.value))}
            className="absolute w-full h-full opacity-0 cursor-pointer"
          />
          <div 
            className="absolute w-3 h-3 bg-white rounded-full shadow pointer-events-none transition-transform" 
            style={{ left: `calc(${percentage}% - 6px)` }}
          />
        </div>
      </div>
    );
  };

  const SelectRow = ({ label, options }: { label: string, options: string[] }) => {
    const [selected, setSelected] = useState(options[0]);
    
    return (
      <div className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2">
        <span className="text-sm text-zinc-400">{label}</span>
        <select 
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-xs text-zinc-300 outline-none cursor-pointer hover:bg-zinc-700 transition-colors"
        >
          {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      </div>
    );
  };

  const ColorRow = ({ label, defaultColor }: { label: string, defaultColor: string }) => (
    <div className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2">
      <span className="text-sm text-zinc-400">{label}</span>
      <input type="color" defaultValue={defaultColor} className="w-8 h-6 rounded border border-border bg-transparent cursor-pointer" />
    </div>
  );

  return (
    <main 
      className="relative w-full h-screen overflow-hidden flex items-center justify-center bg-bg" 
      onMouseMove={handleMouseMove} 
      onMouseLeave={handleMouseLeave}
    >
      <div className="absolute left-0 bottom-0 w-[50%] h-full z-0 pointer-events-none opacity-80">
        <Image 
          src="/character.png" 
          alt="Character" 
          fill
          className="object-cover object-left-bottom [mask-image:linear-gradient(to_right,rgba(0,0,0,1)_40%,rgba(0,0,0,0))]" 
        />
      </div>

      <nav className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-20">
        <Image src="/logo-text.png" alt="7rypurge" width={160} height={40} className="object-contain" />
        <div className="flex gap-6 text-sm font-brand font-semibold tracking-widest text-muted uppercase">
          <a href="#" className="hover:text-accent transition-colors">Requirements</a>
          <a href="#" className="hover:text-accent transition-colors">Products</a>
          <a href="#" className="hover:text-accent transition-colors">Discord</a>
        </div>
      </nav>

      <motion.div 
        style={{ rotateX, rotateY, x: translateX, y: translateY, transformStyle: "preserve-3d" }}
        className="glass-panel rounded-2xl w-[900px] h-[480px] flex flex-col overflow-hidden z-10 relative ml-[32%] mt-12 shadow-2xl"
      >
        <div className="w-full h-10 flex items-center justify-end px-4 gap-3 border-b border-border/50 bg-panel/50">
          <div className="w-3 h-3 rounded-full bg-zinc-600 hover:bg-zinc-400 cursor-pointer transition-colors" />
          <div className="w-3 h-3 rounded-full bg-zinc-600 hover:bg-zinc-400 cursor-pointer transition-colors" />
          <div className="w-3 h-3 rounded-full bg-zinc-600 hover:bg-red-500 cursor-pointer transition-colors" />
        </div>

        <div className="flex h-full">
          <aside className="w-56 border-r border-border/50 bg-panel/30 flex flex-col justify-between">
            <div>
              <div className="p-5 flex items-center gap-3">
                <Image src="/logo-icon.png" alt="Icon" width={24} height={24} className="object-contain" />
                <span className="font-brand font-bold text-lg tracking-widest text-zinc-200">7RYPURGE</span>
              </div>

              <div className="px-3 flex flex-col gap-1">
                {navItems.map((item) => (
                  <button 
                    key={item.name}
                    onClick={() => setActiveTab(item.name)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all font-medium text-sm ${activeTab === item.name ? 'bg-accent/10 text-accent border border-accent/20' : 'text-muted hover:text-accent hover:bg-white/5'}`}
                  >
                    {item.icon}
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 m-3 rounded-xl bg-white/5 border border-white/5 flex items-center gap-3">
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
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                Connected
              </div>
            </div>

            {activeTab === "Combat" && (
              <div className="space-y-4">
                <section>
                  <SectionHeader title="Aim Assist" icon={<Crosshair size={16} />} />
                  <ToggleRow label="Aim Assist" defaultActive={true} />
                  <ToggleRow label="Always enabled" />
                  <ToggleRow label="Aim closest target" />
                  <div className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2">
                    <span className="text-sm text-zinc-400">Aim Assist Keybind</span>
                    <button className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-xs font-mono text-zinc-300 hover:bg-zinc-700 transition-colors active:scale-95">XButton2</button>
                  </div>
                </section>

                <section>
                  <SectionHeader title="Detection Zone" icon={<Eye size={16} />} />
                  <ToggleRow label="FOV" defaultActive={true} />
                  <ToggleRow label="Show FOV In OBS" defaultActive={true} />
                  <SelectRow label="FOV Style" options={["Circle", "Square", "Triangle"]} />
                  <ColorRow label="FOV Color" defaultColor="#8080ff" />
                  <SliderRow label="FOV Size" initialValue={320} min={0} max={640} unit="Size" />
                </section>

                <section>
                  <SectionHeader title="Speed & Smoothness" icon={<Zap size={16} />} />
                  <SliderRow label="Aimbot Speed" initialValue={16} min={0} max={100} />
                  <SliderRow label="Aim Calibration" initialValue={62} min={0} max={100} />
                </section>

                <section>
                  <SectionHeader title="Distance Smoothing" icon={<Crosshair size={16} />} />
                  <ToggleRow label="Distance-Aware Smoothing" />
                </section>

                <section>
                  <SectionHeader title="Targeting" icon={<Crosshair size={16} />} />
                  <SelectRow label="Aiming Point" options={["Head (Top)", "Neck", "Chest", "Closest Bone"]} />
                  <SelectRow label="Detection Origin" options={["Screen Center", "Crosshair", "Mouse Position"]} />
                </section>

                <section>
                  <SectionHeader title="Fine-tuning" icon={<Settings size={16} />} />
                  <SliderRow label="Mouse Jitter" initialValue={0} min={0} max={100} unit="Jitter" />
                  <SliderRow label="Y Offset (Up/Down)" initialValue={0} min={-100} max={100} unit="px" />
                  <SliderRow label="X Offset (Left/Right)" initialValue={0} min={-100} max={100} unit="px" />
                </section>

                <section>
                  <SectionHeader title="Humanizer" icon={<Shield size={16} />} />
                  <ToggleRow label="Enabled" />
                  <SliderRow label="Curve Strength" initialValue={40} min={0} max={100} />
                  <SliderRow label="Speed Variation" initialValue={35} min={0} max={100} />
                  <SliderRow label="Hand Tremor" initialValue={25} min={0} max={100} />
                  <SliderRow label="Overshoot" initialValue={20} min={0} max={100} />
                  <SliderRow label="Reaction Time" initialValue={160} min={0} max={400} unit="ms" />
                </section>
              </div>
            )}

            {activeTab === "Visuals" && (
              <div className="space-y-4">
                <section>
                  <SectionHeader title="Player ESP" icon={<Box size={16} />} />
                  <ToggleRow label="Box ESP" defaultActive={true} />
                  <SelectRow label="Box Style" options={["2D Flat", "3D Box", "Corner"]} />
                  <ToggleRow label="Skeleton" defaultActive={true} />
                  <ToggleRow label="Health Bar" defaultActive={true} />
                  <ToggleRow label="Armor Bar" />
                  <ToggleRow label="Player Name" defaultActive={true} />
                  <ToggleRow label="Distance" />
                  <ToggleRow label="Tracers" />
                  <SelectRow label="Tracer Origin" options={["Top", "Bottom", "Crosshair"]} />
                </section>

                <section>
                  <SectionHeader title="Chams" icon={<Shield size={16} />} />
                  <ToggleRow label="Player Chams" defaultActive={true} />
                  <SelectRow label="Chams Style" options={["Flat", "Glow", "Wireframe"]} />
                  <ToggleRow label="Visible Chams" />
                  <ToggleRow label="Occluded Chams (XQZ)" />
                  <ToggleRow label="Hand Chams" />
                  <ToggleRow label="Weapon Chams" />
                </section>

                <section>
                  <SectionHeader title="Colors & Styling" icon={<Palette size={16} />} />
                  <ColorRow label="Enemy Color" defaultColor="#ff0000" />
                  <ColorRow label="Team Color" defaultColor="#00ff00" />
                  <ColorRow label="Visible Color" defaultColor="#ffffff" />
                  <ColorRow label="Occluded Color" defaultColor="#ff00ff" />
                  <ToggleRow label="Rainbow Mode" />
                </section>

                <section>
                  <SectionHeader title="World ESP" icon={<Globe size={16} />} />
                  <ToggleRow label="Loot / Items" />
                  <ToggleRow label="Vehicles" />
                  <ToggleRow label="Dropped Weapons" />
                  <ToggleRow label="Bomb / Objective" />
                  <ToggleRow label="Grenades / Projectiles" />
                </section>

                <section>
                  <SectionHeader title="Misc Visuals" icon={<Eye size={16} />} />
                  <ToggleRow label="Remove Flash" />
                  <ToggleRow label="Remove Smoke" />
                  <ToggleRow label="Remove Scope" />
                  <ToggleRow label="Radar" />
                  <SliderRow label="FOV Changer" initialValue={90} min={60} max={120} unit="deg" />
                  <ToggleRow label="Stream-Proof Mode" defaultActive={true} />
                </section>
              </div>
            )}

            {activeTab === "Configs" && (
              <div className="space-y-4">
                <section>
                  <SectionHeader title="Saved Configs" icon={<Database size={16} />} />
                  {configs.map((cfg, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2">
                      <span className="text-sm font-medium text-zinc-200">{cfg}</span>
                      <button className="flex items-center gap-1 px-3 py-1.5 bg-accent/10 border border-accent/20 rounded text-xs text-accent hover:bg-accent/20 transition-colors">
                        <Play size={12} /> Load
                      </button>
                    </div>
                  ))}
                </section>

                <section>
                  <SectionHeader title="Create New" icon={<Save size={16} />} />
                  <div className="flex items-center gap-2 bg-panel/80 border border-border/50 rounded-lg p-2 mb-2">
                    <input 
                      type="text" 
                      placeholder="Config Name..." 
                      value={newConfigName}
                      onChange={(e) => setNewConfigName(e.target.value)}
                      className="flex-1 bg-transparent text-sm text-zinc-200 outline-none px-2 placeholder:text-zinc-600"
                    />
                    <button 
                      onClick={handleSaveConfig}
                      className="px-3 py-1.5 bg-accent text-bg font-semibold rounded text-xs hover:bg-accent/90 transition-colors"
                    >
                      Save
                    </button>
                  </div>
                </section>

                <section>
                  <SectionHeader title="Danger Zone" icon={<RotateCcw size={16} />} />
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 flex items-center justify-between">
                    <span className="text-sm text-red-400">Reset all settings to default</span>
                    <button 
                      onClick={handleReset}
                      className="px-3 py-1.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded text-xs hover:bg-red-500/30 transition-colors font-semibold"
                    >
                      Reset
                    </button>
                  </div>
                </section>
              </div>
            )}

            {activeTab === "Exploits" && (
              <div className="flex items-center justify-center h-[70%] text-muted text-sm">
                Exploits settings coming soon.
              </div>
            )}

            {activeTab === "Settings" && (
              <div className="flex items-center justify-center h-[70%] text-muted text-sm">
                Settings coming soon.
              </div>
            )}
          </main>
        </div>
      </motion.div>
    </main>
  );
}
