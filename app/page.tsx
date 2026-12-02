"use client";

import { useState, useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { Crosshair, Eye, Settings, Shield, Database, Zap, Box, Palette, Globe, Plus, Trash2, FolderOpen, RotateCcw, X } from "lucide-react";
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
const PRODUCTS = [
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
