import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Sparkles, BrainCircuit } from 'lucide-react';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import Markdown from 'react-markdown';
import { GameState } from '../types';

interface ChatbotProps {
  gameState: GameState;
}

interface Message {
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}

export const Chatbot: React.FC<ChatbotProps> = ({ gameState }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: '你好！我是游戏大师。需要关于策略、规则的帮助，或者只是想聊聊游戏吗？' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const aiRef = useRef<GoogleGenAI | null>(null);
  const chatRef = useRef<any>(null);

  useEffect(() => {
    if (process.env.GEMINI_API_KEY) {
      aiRef.current = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || !aiRef.current || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const systemPrompt = `你是卡牌游戏“元素冲突 AI”的游戏大师。
规则：
- 元素克制：火克土，土克水，水克火。风是中立的。
- 属性克制会获得 +3 战力。
- 战力高的一方赢得回合，失败方受到等于战力差的伤害。
- 双方初始生命值均为 20。
- 卡牌技能：
  - 火 (燃烧)：直接造成2点伤害。
  - 水 (治愈)：恢复2点生命值。
  - 土 (坚壁)：受到的伤害-2。
  - 风 (顺风)：额外抽1张牌。

当前游戏状态：
- 玩家 HP：${gameState.playerHp}
- AI HP：${gameState.aiHp}
- 玩家手牌：${gameState.playerHand.map(c => `${c.element}(${c.power})`).join(', ')}
- AI 手牌：${gameState.aiHand.length} 张（对玩家隐藏）
- 回合阶段：${gameState.turnPhase}
- 最近日志：${gameState.log.slice(-3).join(' | ')}

提供策略建议、解释规则，或扮演游戏大师的角色。请简明扼要并提供帮助。`;

      if (!chatRef.current) {
        chatRef.current = aiRef.current.chats.create({
          model: 'gemini-3.1-pro-preview',
          config: {
            systemInstruction: systemPrompt,
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
          }
        });
      }

      setMessages(prev => [...prev, { role: 'model', text: '', isThinking: true }]);

      const response = await chatRef.current.sendMessageStream({ message: userMessage });
      
      let fullText = '';
      for await (const chunk of response) {
        fullText += chunk.text;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = { role: 'model', text: fullText, isThinking: false };
          return newMessages;
        });
      }
    } catch (error) {
      console.error('Error generating response:', error);
      setMessages(prev => {
        const newMessages = [...prev];
        if (newMessages[newMessages.length - 1].isThinking) {
          newMessages[newMessages.length - 1] = { role: 'model', text: '抱歉，我遇到了一个错误。', isThinking: false };
        } else {
          newMessages.push({ role: 'model', text: '抱歉，我遇到了一个错误。' });
        }
        return newMessages;
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 p-4 bg-indigo-600 text-white rounded-full shadow-2xl z-40 hover:bg-indigo-700 transition-colors"
      >
        <MessageCircle size={28} />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 w-80 sm:w-96 h-[32rem] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            <div className="p-4 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
              <div className="flex items-center gap-2 text-indigo-400">
                <BrainCircuit size={20} />
                <h3 className="font-bold text-slate-100">游戏大师 AI</h3>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900/50">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-br-sm' 
                      : 'bg-slate-800 text-slate-200 rounded-bl-sm border border-slate-700'
                  }`}>
                    {msg.isThinking ? (
                      <div className="flex items-center gap-2 text-indigo-300">
                        <Sparkles size={16} className="animate-pulse" />
                        <span className="text-sm italic">深度思考中...</span>
                      </div>
                    ) : (
                      <div className="prose prose-invert prose-sm max-w-none">
                        <Markdown>{msg.text}</Markdown>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-slate-800 border-t border-slate-700">
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="询问建议..."
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Send size={20} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
