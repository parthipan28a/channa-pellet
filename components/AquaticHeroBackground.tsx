"use client";

import React from "react";

export default function AquaticHeroBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Deep Underwater Glow Gradients */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-aqua-neon/15 via-aquatic-500/10 to-transparent blur-[120px] rounded-full" />
      <div className="absolute top-1/3 -left-40 w-[500px] h-[500px] bg-aquatic-600/10 blur-[140px] rounded-full" />
      <div className="absolute top-1/2 -right-40 w-[600px] h-[600px] bg-aqua-neon/10 blur-[150px] rounded-full" />

      {/* Subtle Aquatic Wave Light Lines */}
      <svg
        className="absolute top-0 left-0 w-full h-full opacity-20"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        viewBox="0 0 1440 900"
      >
        <path
          d="M0,160L80,186.7C160,213,320,267,480,261.3C640,256,800,192,960,181.3C1120,171,1280,213,1360,234.7L1440,256L1440,0L1360,0C1280,0,1120,0,960,0C800,0,640,0,480,0C320,0,160,0,80,0L0,0Z"
          fill="url(#gradWave1)"
        />
        <defs>
          <linearGradient id="gradWave1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0f1d35" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Floating Ambient Oxygen Particles */}
      <div className="absolute bottom-10 left-[15%] w-3 h-3 rounded-full bg-aqua-neon/30 blur-[1px] animate-float-slow" />
      <div className="absolute bottom-24 left-[35%] w-2 h-2 rounded-full bg-cyan-300/40 blur-[1px] animate-float-slow [animation-delay:2s]" />
      <div className="absolute bottom-16 right-[20%] w-4 h-4 rounded-full bg-aqua-neon/20 blur-[2px] animate-float-slow [animation-delay:4s]" />
      <div className="absolute bottom-40 right-[40%] w-2 h-2 rounded-full bg-gold-400/30 blur-[1px] animate-float-slow [animation-delay:1s]" />
    </div>
  );
}
