import React from 'react';
import { motion } from 'motion/react';
import { Flame, Droplet, Mountain, Wind, Wand2 } from 'lucide-react';
import { Card } from '../types';

interface CardViewProps {
  card: Card;
  onClick?: () => void;
  onEdit?: (card: Card) => void;
  disabled?: boolean;
  hidden?: boolean;
  selected?: boolean;
}

export const CardView: React.FC<CardViewProps> = ({ card, onClick, onEdit, disabled, hidden, selected }) => {
  const getColors = (element: string) => {
    switch (element) {
      case '火': return 'bg-red-500 text-red-50 border-red-700';
      case '水': return 'bg-blue-500 text-blue-50 border-blue-700';
      case '土': return 'bg-emerald-600 text-emerald-50 border-emerald-800';
      case '风': return 'bg-slate-400 text-slate-50 border-slate-600';
      default: return 'bg-gray-500 text-gray-50 border-gray-700';
    }
  };

  const getIcon = (element: string) => {
    switch (element) {
      case '火': return <Flame size={24} />;
      case '水': return <Droplet size={24} />;
      case '土': return <Mountain size={24} />;
      case '风': return <Wind size={24} />;
      default: return null;
    }
  };

  if (hidden) {
    return (
      <motion.div
        className="w-24 h-36 sm:w-32 sm:h-48 rounded-xl bg-slate-800 border-2 border-slate-600 flex items-center justify-center shadow-md"
        initial={{ rotateY: 180 }}
        animate={{ rotateY: 180 }}
      >
        <div className="w-16 h-24 sm:w-20 sm:h-32 border-2 border-slate-600 rounded-lg opacity-50 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full bg-slate-700" />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={!disabled ? { y: -10, scale: 1.05 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      onClick={!disabled ? onClick : undefined}
      className={`relative w-24 h-36 sm:w-32 sm:h-48 rounded-xl border-2 shadow-lg flex flex-col justify-between p-2 sm:p-3 cursor-pointer transition-colors overflow-hidden ${getColors(card.element)} ${selected ? 'ring-4 ring-yellow-400 ring-offset-2 ring-offset-slate-900' : ''} ${disabled ? 'opacity-70 cursor-not-allowed' : ''}`}
    >
      {card.imageUrl && (
        <div className="absolute inset-0 z-0 opacity-40">
          <img src={card.imageUrl} alt="Card Art" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        </div>
      )}
      
      <div className="relative z-10 flex justify-between items-start">
        <span className="text-sm sm:text-base font-bold tracking-wider drop-shadow-md">{card.element}</span>
        <div className="flex flex-col gap-1 items-end">
          <div className="bg-black/20 p-1 rounded-full backdrop-blur-sm">
            {getIcon(card.element)}
          </div>
          {onEdit && !disabled && (
            <button 
              onClick={(e) => { e.stopPropagation(); onEdit(card); }}
              className="mt-1 p-1 bg-indigo-500/80 hover:bg-indigo-400 text-white rounded-full backdrop-blur-sm transition-colors shadow-md"
              title="定制原画"
            >
              <Wand2 size={14} />
            </button>
          )}
        </div>
      </div>
      
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center">
        <span className="text-4xl sm:text-5xl font-black drop-shadow-md">{card.power}</span>
        <span className="text-[10px] sm:text-xs font-medium opacity-80 uppercase tracking-widest mt-1">战力</span>
      </div>
      
      <div className="relative z-10 mt-auto pt-1 sm:pt-2 border-t border-white/20 text-center bg-black/10 backdrop-blur-sm rounded-b-lg -mx-2 -mb-2 px-2 pb-2">
        <div className="text-[10px] sm:text-xs font-bold drop-shadow-md">{card.skillName}</div>
        <div className="text-[8px] sm:text-[10px] opacity-90 leading-tight drop-shadow-md">{card.skillDesc}</div>
      </div>
    </motion.div>
  );
};
