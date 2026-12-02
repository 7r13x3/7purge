"use client";

import { useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Crosshair, Eye, Settings, Shield, Database, Zap } from "lucide-react";
import Image from "next/image";

export default function Home() {
  const [activeTab, setActiveTab] = useState("Combat");

  // Physics for the 3D Tilt (Cranked up)
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });

  // Increased tilt from 7deg to 15deg for a harder swing
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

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

  const navItems = [
    { name: "Combat", icon: <Crosshair size={18} /> },
    { name: "Visuals", icon: <Eye size={18} /> },
    { name: "Exploits", icon: <Zap size={18} /> },
    { name: "Configs", icon: <Database size={18} /> },
    { name: "Settings", icon: <Settings size={18} /> },
  ];

  // Reusable components for the menu rows
  const SectionHeader = ({ title, icon }: { title: string, icon: React.ReactNode }) => (
    <h3 className="text-sm font-semibold text-zinc-200 mb-3 flex items-center gap-2">
      <span className="text-accent">{icon}</span> {title}
    </h3>
  );

  const ToggleRow = ({ label, active = false }: { label: string, active?: boolean }) => (
    <div className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2">
      <span className="text-sm text-zinc-400">{label}</span>
      <button className={`w-10 h-5 rounded-full relative transition-colors focus:outline-none ${active ? 'bg-accent' : 'bg-zinc-700'}`}>
        <div className={`w-4 h-4 rounded-full bg-panel absolute top-0.5 transition-transform ${active ? 'right-0.5' : 'left-0.5'}`} />
      </button>
    </div>
  );

  const SliderRow = ({ label, value }: { label: string, value: string }) => (
    <div className="bg-panel/80 border border-border/50 rounded-lg p-3 mb-2 flex flex-col gap-3">
      <div className="flex justify-between items-center">
        <span className="text-sm text-zinc-400">{label}</span>
        <span className="text-xs font-mono text-zinc-300">{value}</span>
      </div>
      <div className="w-full h-1.5 bg-zinc-800 rounded-full relative">
        <div className="absolute top-0 left-0 h-full bg-accent rounded-full w-1/2"></div>
        <div className="absolute top-1/2 -translate-y-1/2 left-1/2 w-3 h-3 bg-white rounded-full shadow cursor-pointer"></div>
      </div>
    </div>
  );

  const SelectRow = ({ label, value }: { label: string, value: string }) => (
    <div className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2">
      <span className="text-sm text-zinc-400">{label}</span>
      <button className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-xs text-zinc-300 flex items-center gap-2 hover:bg-zinc-700 transition-colors">
        {value} <span className="text-zinc-500">▼</span>
      </button>
    </div>
  );

  return (
    <main 
      className="relative w-full h-screen overflow-hidden flex items-center justify-center bg-bg" 
      onMouseMove={handleMouseMove} 
      onMouseLeave={handleMouseLeave}
    >
      
      {/* Character Background Layer */}
      <div className="absolute left-0 bottom-0 w-[50%] h-full z-0 pointer-events-none opacity-80">
        <Image 
          src="/character.png" 
          alt="Character" 
          fill
          className="object-cover object-left-bottom [mask-image:linear-gradient(to_right,rgba(0,0,0,1)_40%,rgba(0,0,0,0))]" 
        />
      </div>

      {/* Top Navigation */}
      <nav className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-20">
        <Image src="/logo-text.png" alt="7rypurge" width={160} height={40} className="object-contain" />
        <div className="flex gap-6 text-sm font-brand font-semibold tracking-widest text-muted uppercase">
          <a href="#" className="hover:text-accent transition-colors">Requirements</a>
          <a href="#" className="hover:text-accent transition-colors">Products</a>
          <a href="#" className="hover:text-accent transition-colors">Discord</a>
        </div>
      </nav>

      {/* Main Interface Window */}
      <motion.div 
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="glass-panel rounded-2xl w-[720px] h-[550px] flex flex-col overflow-hidden z-10 relative ml-[20%] mt-12 shadow-2xl"
      >
        {/* Titlebar */}
        <div className="w-full h-10 flex items-center justify-end px-4 gap-3 border-b border-border/50 bg-panel/50">
          <div className="w-3 h-3 rounded-full bg-zinc-600 hover:bg-zinc-400 cursor-pointer transition-colors" />
          <div className="w-3 h-3 rounded-full bg-zinc-600 hover:bg-zinc-400 cursor-pointer transition-colors" />
          <div className="w-3 h-3 rounded-full bg-zinc-600 hover:bg-red-500 cursor-pointer transition-colors" />
        </div>

        <div className="flex h-full">
          {/* Sidebar */}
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

            {/* User Profile (Name changed to Try) */}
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

          {/* Content Workspace */}
          <main className="flex-1 p-5 bg-gradient-to-br from-transparent to-panel/50 overflow-y-auto">
            
            {/* Status Pill */}
            <div className="flex justify-end mb-4">
              <div className="px-3 py-1 rounded-full border border-border bg-panel text-[11px] font-medium text-silver flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                Connected
              </div>
            </div>

            {activeTab === "Combat" ? (
              <div className="space-y-4">
                
                {/* 1. Aim Assist */}
                <section>
                  <SectionHeader title="Aim Assist" icon={<Crosshair size={16} />} />
                  <ToggleRow label="Aim Assist" active={true} />
                  <ToggleRow label="Always enabled" />
                  <ToggleRow label="Aim closest target" />
                  <div className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2">
                    <span className="text-sm text-zinc-400">Aim Assist Keybind</span>
                    <button className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-xs font-mono text-zinc-300 hover:bg-zinc-700 transition-colors">XButton2</button>
                  </div>
                </section>

                {/* 2. Detection Zone */}
                <section>
                  <SectionHeader title="Detection Zone" icon={<Eye size={16} />} />
                  <ToggleRow label="FOV" active={true} />
                  <ToggleRow label="Show FOV In OBS" active={true} />
                  <SelectRow label="FOV Style" value="Circle" />
                  <div className="flex items-center justify-between bg-panel/80 border border-border/50 rounded-lg p-3 mb-2">
                    <span className="text-sm text-zinc-400">FOV Color</span>
                    <div className="w-6 h-6 rounded border border-border bg-[#8080ff]"></div>
                  </div>
                  <SliderRow label="FOV Size" value="320 Size" />
                </section>

                {/* 3. Speed & Smoothness */}
                <section>
                  <SectionHeader title="Speed & Smoothness" icon={<Zap size={16} />} />
                  <SliderRow label="Aimbot Speed" value="16" />
                  <SliderRow label="Aim Calibration" value="62" />
                </section>

                {/* 4. Distance Smoothing */}
                <section>
                  <SectionHeader title="Distance Smoothing" icon={<Crosshair size={16} />} />
                  <ToggleRow label="Distance-Aware Smoothing" />
                </section>

                {/* 5. Targeting */}
                <section>
                  <SectionHeader title="Targeting" icon={<Crosshair size={16} />} />
                  <SelectRow label="Aiming Point" value="Head (Top)" />
                  <SelectRow label="Detection Origin" value="Screen Center" />
                </section>

                {/* 6. Fine-tuning */}
                <section>
                  <SectionHeader title="Fine-tuning" icon={<Settings size={16} />} />
                  <SliderRow label="Mouse Jitter" value="0 Jitter" />
                  <SliderRow label="Y Offset (Up/Down)" value="0 px" />
                  <SliderRow label="X Offset (Left/Right)" value="0 px" />
                </section>

                {/* 7. Humanizer */}
                <section>
                  <SectionHeader title="Humanizer" icon={<Shield size={16} />} />
                  <ToggleRow label="Enabled" />
                  <SliderRow label="Curve Strength" value="40" />
                  <SliderRow label="Speed Variation" value="35" />
                  <SliderRow label="Hand Tremor" value="25" />
                  <SliderRow label="Overshoot" value="20" />
                  <SliderRow label="Reaction Time" value="160 ms" />
                </section>

              </div>
            ) : (
              <div className="flex items-center justify-center h-[70%] text-muted text-sm">
                {activeTab} settings coming soon.
              </div>
            )}
          </main>
        </div>
      </motion.div>
    </main>
  );
}
