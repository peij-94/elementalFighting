import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Wand2, Loader2, Image as ImageIcon } from 'lucide-react';
import { Card } from '../types';
import { GoogleGenAI } from '@google/genai';

interface Props {
  card: Card;
  onClose: () => void;
  onSave: (cardId: string, imageUrl: string) => void;
}

export const CardEditor: React.FC<Props> = ({ card, onClose, onSave }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(card.imageUrl);

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      const parts: any[] = [];
      
      if (previewUrl) {
        // It's an edit, extract base64
        const base64Data = previewUrl.split(',')[1];
        parts.push({
          inlineData: {
            data: base64Data,
            mimeType: 'image/png'
          }
        });
      }
      
      parts.push({ text: prompt });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          setPreviewUrl(`data:image/png;base64,${part.inlineData.data}`);
          break;
        }
      }
    } catch (error) {
      console.error("Image generation failed:", error);
      alert("生成失败，请重试。");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col"
      >
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Wand2 size={20} className="text-indigo-400" />
            定制卡牌原画
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 flex flex-col items-center gap-6">
          {/* Preview Area */}
          <div className="w-48 h-72 rounded-xl border-2 border-slate-700 bg-slate-800 flex items-center justify-center relative overflow-hidden shadow-xl">
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="flex flex-col items-center text-slate-500 gap-2">
                <ImageIcon size={48} opacity={0.5} />
                <span className="text-sm font-medium">暂无原画</span>
              </div>
            )}
            
            {/* Card Overlay to show how it looks */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none flex flex-col justify-between p-3">
               <div className="flex justify-between items-start">
                  <span className="text-base font-bold tracking-wider text-white drop-shadow-md">{card.element}</span>
               </div>
               <div className="text-center">
                  <div className="text-4xl font-black text-white drop-shadow-md">{card.power}</div>
                  <div className="text-xs font-bold text-white drop-shadow-md">{card.skillName}</div>
               </div>
            </div>
          </div>

          <div className="w-full space-y-3">
            <label className="text-sm font-medium text-slate-300">
              描述你想要的画面 (例如: "一只燃烧的火龙", "添加复古滤镜")
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="输入提示词..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                disabled={isLoading}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              />
              <button
                onClick={handleGenerate}
                disabled={!prompt.trim() || isLoading}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors flex items-center justify-center min-w-[80px]"
              >
                {isLoading ? <Loader2 size={20} className="animate-spin" /> : '生成'}
              </button>
            </div>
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
            onClick={() => {
              if (previewUrl) onSave(card.id, previewUrl);
              onClose();
            }}
            disabled={!previewUrl || previewUrl === card.imageUrl}
            className="px-6 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-500 disabled:opacity-50 transition-colors font-medium"
          >
            保存应用
          </button>
        </div>
      </motion.div>
    </div>
  );
};
