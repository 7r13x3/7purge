"use client";

import { useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Crosshair, Eye, Settings, Shield, Database, Zap } from "lucide-react";
import Image from "next/image";

export default function Home() {
  const [activeTab, setActiveTab] = useState("Combat");

  // Physics for the 3D Tilt
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7deg", "-7deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7deg", "7deg"]);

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

  return (
    <main 
      className="relative w-full h-screen overflow-hidden flex items-center justify-center bg-bg" 
      onMouseMove={handleMouseMove} 
      onMouseLeave={handleMouseLeave}
    >
      
      {/* 1. Character Background Layer (Left side) */}
      <div className="absolute left-0 bottom-0 w-[50%] h-full z-0 pointer-events-none opacity-80">
        <Image 
          src="/character.png" 
          alt="Character" 
          fill
          className="object-cover object-left-bottom [mask-image:linear-gradient(to_right,rgba(0,0,0,1)_40%,rgba(0,0,0,0))]" 
        />
      </div>

      {/* 2. Top Navigation */}
      <nav className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-20">
        <Image src="/logo-text.png" alt="7rypurge" width={160} height={40} className="object-contain" />
        <div className="flex gap-6 text-sm font-brand font-semibold tracking-widest text-muted uppercase">
          <a href="#" className="hover:text-accent transition-colors">Requirements</a>
          <a href="#" className="hover:text-accent transition-colors">Products</a>
          <a href="#" className="hover:text-accent transition-colors">Discord</a>
        </div>
      </nav>

      {/* 3. Main Interface Window (Right side with 3D Tilt) */}
      <motion.div 
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="glass-panel rounded-2xl w-[850px] h-[600px] flex flex-col overflow-hidden z-10 relative ml-[20%] mt-12 shadow-2xl"
      >
        {/* Titlebar (macOS style) */}
        <div className="w-full h-10 flex items-center justify-end px-4 gap-3 border-b border-border/50 bg-panel/50">
          <div className="w-3 h-3 rounded-full bg-zinc-600 hover:bg-zinc-400 cursor-pointer transition-colors" />
          <div className="w-3 h-3 rounded-full bg-zinc-600 hover:bg-zinc-400 cursor-pointer transition-colors" />
          <div className="w-3 h-3 rounded-full bg-zinc-600 hover:bg-red-500 cursor-pointer transition-colors" />
        </div>

        <div className="flex h-full">
          {/* Sidebar */}
          <aside className="w-64 border-r border-border/50 bg-panel/30 flex flex-col justify-between">
            <div>
              <div className="p-6 flex items-center gap-3">
                <Image src="/logo-icon.png" alt="Icon" width={28} height={28} className="object-contain" />
                <span className="font-brand font-bold text-lg tracking-widest text-zinc-200">7RYPURGE</span>
              </div>

              <div className="px-3 flex flex-col gap-1">
                {navItems.map((item) => (
                  <button 
                    key={item.name}
                    onClick={() => setActiveTab(item.name)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium text-sm ${activeTab === item.name ? 'bg-accent/10 text-accent border border-accent/20' : 'text-muted hover:text-accent hover:bg-white/5'}`}
                  >
                    {item.icon}
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            {/* User Profile */}
            <div className="p-4 m-4 rounded-xl bg-white/5 border border-white/5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                <span className="text-xs font-bold text-zinc-400">VT</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-200">Veta</p>
                <p className="text-xs text-muted">Premium</p>
              </div>
            </div>
          </aside>

          {/* Content Workspace */}
          <main className="flex-1 p-6 bg-gradient-to-br from-transparent to-panel/50 overflow-y-auto">
            
            {/* Status Pill */}
            <div className="flex justify-end mb-6">
              <div className="px-4 py-1.5 rounded-full border border-border bg-panel text-xs font-medium text-silver flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                Connected
              </div>
            </div>

            {/* Settings Panel */}
            <div className="space-y-6">
              <section className="bg-panel/80 border border-border/50 rounded-xl p-5">
                <h3 className="text-sm font-semibold text-zinc-200 mb-4 flex items-center gap-2">
                  <span className="w-1 h-4 bg-accent rounded-full" /> {activeTab} Settings
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-400">Enable {activeTab}</span>
                    <button className="w-10 h-5 rounded-full bg-accent relative transition-colors focus:outline-none">
                      <div className="w-4 h-4 rounded-full bg-panel absolute top-0.5 right-0.5 transition-transform" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-400">Mode</span>
                    <button className="px-3 py-1 bg-zinc-800 border border-zinc-700 rounded text-xs font-mono text-zinc-300 hover:bg-zinc-700 transition-colors">Legit</button>
                  </div>
                </div>
              </section>
            </div>
          </main>
        </div>
      </motion.div>
    </main>
  );
}
