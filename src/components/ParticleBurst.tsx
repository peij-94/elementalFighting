import React from 'react';
import { motion } from 'motion/react';
import { Element } from '../types';

export const ParticleBurst: React.FC<{ element: Element, isPlayer: boolean, trigger: string }> = ({ element, isPlayer, trigger }) => {
  if (trigger !== 'skill') return null;

  const renderFire = () => {
    const targetX = isPlayer ? 300 : -300;
    return (
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
        {/* Core Fireball */}
        <motion.div
          initial={{ x: 0, scale: 0, opacity: 1 }}
          animate={{ x: targetX, scale: [0, 2, 1.5, 0], opacity: [1, 1, 0] }}
          transition={{ duration: 0.8, ease: "easeIn" }}
          className="absolute w-16 h-16 bg-orange-500 rounded-full blur-md shadow-[0_0_40px_rgba(239,68,68,1)]"
        />
        {/* Trailing sparks */}
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, scale: 0 }}
            animate={{ 
              x: targetX + (Math.random() - 0.5) * 150, 
              y: (Math.random() - 0.5) * 100,
              scale: [0, Math.random() * 1.5 + 0.5, 0]
            }}
            transition={{ duration: 0.8, delay: Math.random() * 0.2, ease: "easeOut" }}
            className="absolute w-4 h-4 bg-yellow-400 rounded-full blur-[2px]"
          />
        ))}
      </div>
    );
  };

  const renderWater = () => {
    return (
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
        {/* Healing Aura */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.5, 2], opacity: [0, 0.6, 0] }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="absolute w-32 h-32 border-4 border-blue-400 rounded-full shadow-[0_0_20px_rgba(96,165,250,0.8)]"
        />
        {/* Falling Droplets */}
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: -120 - Math.random() * 50, x: (Math.random() - 0.5) * 100, scale: 0, opacity: 0 }}
            animate={{ 
              y: 20 + Math.random() * 40, 
              scale: [0, 1, 0],
              opacity: [0, 1, 0]
            }}
            transition={{ duration: 1.0, delay: Math.random() * 0.4, ease: "easeIn" }}
            className="absolute w-2 h-6 bg-cyan-400 rounded-full blur-[1px]"
          />
        ))}
      </div>
    );
  };

  const renderEarth = () => {
    const shieldX = isPlayer ? 100 : -100;
    return (
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
        {/* Shield Wall */}
        {Array.from({ length: 6 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: 100, x: shieldX, opacity: 0, scale: 0 }}
            animate={{ 
              y: -70 + i * 30, 
              opacity: [0, 1, 1, 0],
              scale: [0, 1.2, 1.2, 0]
            }}
            transition={{ duration: 1.4, delay: i * 0.1, ease: "easeOut" }}
            className="absolute w-8 h-16 bg-emerald-800 border-2 border-emerald-400 rounded-sm shadow-[0_0_20px_rgba(16,185,129,0.8)]"
          />
        ))}
      </div>
    );
  };

  const renderAir = () => {
    return (
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
        {/* Swirling Tornado */}
        {Array.from({ length: 15 }).map((_, i) => {
          const delay = Math.random() * 0.4;
          return (
            <motion.div
              key={i}
              initial={{ rotate: 0, scale: 0, opacity: 0 }}
              animate={{ 
                rotate: 360 + Math.random() * 360, 
                scale: [0, 1.2, 1.5, 0],
                opacity: [0, 0.8, 0]
              }}
              transition={{ duration: 1.2, delay, ease: "easeInOut" }}
              className="absolute w-28 h-8 border-t-4 border-slate-200 rounded-[100%] blur-[1px]"
              style={{ y: (Math.random() - 0.5) * 140 }}
            />
          );
        })}
      </div>
    );
  };

  switch (element) {
    case '火': return renderFire();
    case '水': return renderWater();
    case '土': return renderEarth();
    case '风': return renderAir();
    default: return null;
  }
};
