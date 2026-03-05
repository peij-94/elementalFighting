import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Settings2 } from 'lucide-react';
import { GameConfig } from '../types';

interface Props {
  config: GameConfig;
  onSave: (newConfig: GameConfig) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<Props> = ({ config, onSave, onClose }) => {
  const [startingHp, setStartingHp] = useState(config.startingHp);
  const [handSize, setHandSize] = useState(config.handSize);
  const [deckSize, setDeckSize] = useState(config.deckSize);

  const handleSave = () => {
    onSave({
      startingHp: Math.max(1, startingHp),
      handSize: Math.max(1, Math.min(10, handSize)),
      deckSize: Math.max(5, Math.min(100, deckSize)),
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col"
      >
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Settings2 size={20} className="text-indigo-400" />
            游戏规则设置
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex justify-between">
              <span>起始生命值</span>
              <span className="text-indigo-400">{startingHp}</span>
            </label>
            <input 
              type="range" 
              min="10" max="100" step="5"
              value={startingHp}
              onChange={(e) => setStartingHp(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex justify-between">
              <span>初始手牌数量</span>
              <span className="text-indigo-400">{handSize}</span>
            </label>
            <input 
              type="range" 
              min="3" max="10" step="1"
              value={handSize}
              onChange={(e) => setHandSize(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex justify-between">
              <span>牌库大小</span>
              <span className="text-indigo-400">{deckSize}</span>
            </label>
            <input 
              type="range" 
              min="10" max="60" step="5"
              value={deckSize}
              onChange={(e) => setDeckSize(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </div>
          
          <div className="text-xs text-slate-500 bg-slate-800/50 p-3 rounded-lg">
            注意：保存设置将会立即重新开始游戏。
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-800/50 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-slate-300 hover:bg-slate-700 transition-colors"
          >
            取消
          </button>
          <button 
            onClick={handleSave}
            className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors font-medium"
          >
            保存并重开
          </button>
        </div>
      </motion.div>
    </div>
  );
};
