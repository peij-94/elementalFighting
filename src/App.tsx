import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { generateDeck, getAdvantage } from './gameLogic';
import { CardView } from './components/CardView';
import { Chatbot } from './components/Chatbot';
import { ParticleBurst } from './components/ParticleBurst';
import { CardEditor } from './components/CardEditor';
import { Card, GameState } from './types';
import { Shield, Zap, RefreshCw } from 'lucide-react';

export default function App() {
  const [combatAnim, setCombatAnim] = useState<'idle' | 'skill' | 'clash' | 'player_win' | 'ai_win' | 'tie'>('idle');
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [gameState, setGameState] = useState<GameState>({
    playerHp: 20,
    aiHp: 20,
    playerHand: [],
    aiHand: [],
    playerDeck: [],
    aiDeck: [],
    playerPlayedCard: null,
    aiPlayedCard: null,
    turnPhase: 'player_select',
    winner: null,
    log: ['游戏开始！请选择一张卡牌打出。'],
  });

  // Initialize game
  useEffect(() => {
    startNewGame();
  }, []);

  const startNewGame = () => {
    const pDeck = generateDeck(20);
    const aDeck = generateDeck(20);
    
    setGameState({
      playerHp: 20,
      aiHp: 20,
      playerHand: pDeck.splice(0, 5),
      aiHand: aDeck.splice(0, 5),
      playerDeck: pDeck,
      aiDeck: aDeck,
      playerPlayedCard: null,
      aiPlayedCard: null,
      turnPhase: 'player_select',
      winner: null,
      log: ['游戏开始！请选择一张卡牌打出。'],
    });
  };

  const drawCard = () => {
    if (gameState.turnPhase !== 'player_select') return;
    if (gameState.playerHand.length >= 5) return;
    if (gameState.playerDeck.length === 0) return;

    setGameState(prev => {
      const nextDeck = [...prev.playerDeck];
      const nextHand = [...prev.playerHand];
      
      const drawnCard = nextDeck.shift()!;
      nextHand.push(drawnCard);

      return {
        ...prev,
        playerDeck: nextDeck,
        playerHand: nextHand,
        log: [...prev.log, `你抽取了一张卡牌。`],
      };
    });
  };

  const playCard = (card: Card) => {
    if (gameState.turnPhase !== 'player_select') return;

    const aiCardIndex = Math.floor(Math.random() * gameState.aiHand.length);
    const aiCard = gameState.aiHand[aiCardIndex];

    const newPlayerHand = gameState.playerHand.filter(c => c.id !== card.id);
    const newAiHand = gameState.aiHand.filter((_, i) => i !== aiCardIndex);

    setGameState(prev => ({
      ...prev,
      playerHand: newPlayerHand,
      aiHand: newAiHand,
      playerPlayedCard: card,
      aiPlayedCard: aiCard,
      turnPhase: 'resolution',
    }));

    setCombatAnim('idle');

    // Step 1: Skill animation (Wait 2 seconds before triggering)
    setTimeout(() => {
      setCombatAnim('skill');
      
      // Step 2: Clash animation
      setTimeout(() => {
        setCombatAnim('clash');
        
        // Step 3: Determine winner and show attack animation
        setTimeout(() => {
          const pAdv = getAdvantage(card.element, aiCard.element);
          const aAdv = getAdvantage(aiCard.element, card.element);
          const pTotal = card.power + pAdv;
          const aTotal = aiCard.power + aAdv;
          
          if (pTotal > aTotal) setCombatAnim('player_win');
          else if (aTotal > pTotal) setCombatAnim('ai_win');
          else setCombatAnim('tie');

          // Step 4: Resolve turn (apply damage, log, etc.)
          setTimeout(() => {
            resolveTurn(card, aiCard, newPlayerHand, newAiHand, pTotal, aTotal, pAdv, aAdv);
            
            // Reset after showing result
            setTimeout(() => {
              setCombatAnim('idle');
              setGameState(prev => {
                if (prev.winner) return { ...prev, turnPhase: 'game_over' };
                return {
                  ...prev,
                  playerPlayedCard: null,
                  aiPlayedCard: null,
                  turnPhase: 'player_select',
                };
              });
            }, 2000);

          }, 800);

        }, 600);
      }, 1500);
    }, 2000);
  };

  const resolveTurn = (pCard: Card, aCard: Card, pHand: Card[], aHand: Card[], pTotal: number, aTotal: number, pAdv: number, aAdv: number) => {
    let pDamage = 0;
    let aDamage = 0;
    let logMsg = `你打出了 ${pCard.element}(${pCard.power})，AI 打出了 ${aCard.element}(${aCard.power})。`;

    if (pAdv > 0) logMsg += `你的 ${pCard.element} 克制 ${aCard.element} (+3 战力)！`;
    if (aAdv > 0) logMsg += `AI 的 ${aCard.element} 克制 ${pCard.element} (+3 战力)！`;

    if (pTotal > aTotal) {
      aDamage = pTotal - aTotal;
      logMsg += `你赢得了这一回合！AI 受到 ${aDamage} 点伤害。`;
    } else if (aTotal > pTotal) {
      pDamage = aTotal - pTotal;
      logMsg += `AI 赢得了这一回合！你受到 ${pDamage} 点伤害。`;
    } else {
      logMsg += `平局！没有伤害。`;
    }

    let pSkillLog = '';
    let aSkillLog = '';

    // Apply Earth Shield
    if (pCard.element === '土') {
        pDamage = Math.max(0, pDamage - 2);
        pSkillLog += `你的[坚壁]抵挡了2点伤害。`;
    }
    if (aCard.element === '土') {
        aDamage = Math.max(0, aDamage - 2);
        aSkillLog += `AI的[坚壁]抵挡了2点伤害。`;
    }

    // Apply Fire Burn
    let pDirectDamage = 0;
    let aDirectDamage = 0;
    if (pCard.element === '火') {
        aDirectDamage += 2;
        pSkillLog += `你的[燃烧]造成2点直接伤害。`;
    }
    if (aCard.element === '火') {
        pDirectDamage += 2;
        aSkillLog += `AI的[燃烧]造成2点直接伤害。`;
    }

    // Apply Water Heal
    let pHeal = 0;
    let aHeal = 0;
    if (pCard.element === '水') {
        pHeal += 2;
        pSkillLog += `你的[治愈]恢复了2点生命。`;
    }
    if (aCard.element === '水') {
        aHeal += 2;
        aSkillLog += `AI的[治愈]恢复了2点生命。`;
    }

    // Apply Air Draw
    let pDrawExtra = 0;
    let aDrawExtra = 0;
    if (pCard.element === '风') {
        pDrawExtra += 1;
        pSkillLog += `你的[顺风]让你额外抽1张牌。`;
    }
    if (aCard.element === '风') {
        aDrawExtra += 1;
        aSkillLog += `AI的[顺风]额外抽1张牌。`;
    }

    if (pSkillLog) logMsg += ' ' + pSkillLog;
    if (aSkillLog) logMsg += ' ' + aSkillLog;

    setGameState(prev => {
      const newPHp = Math.min(20, Math.max(0, prev.playerHp - pDamage - pDirectDamage + pHeal));
      const newAHp = Math.min(20, Math.max(0, prev.aiHp - aDamage - aDirectDamage + aHeal));
      
      let winner = null;
      if (newPHp === 0 && newAHp === 0) winner = 'draw';
      else if (newPHp === 0) winner = 'ai';
      else if (newAHp === 0) winner = 'player';

      // Draw cards if not game over
      let nextPHand = [...pHand];
      let nextAHand = [...aHand];
      let nextPDeck = [...prev.playerDeck];
      let nextADeck = [...prev.aiDeck];

      if (!winner) {
        // Air extra draw for player
        for (let i = 0; i < pDrawExtra; i++) {
            if (nextPDeck.length > 0 && nextPHand.length < 5) nextPHand.push(nextPDeck.shift()!);
        }
        
        // AI automatically draws to 5 (including any extra draws)
        while (nextAHand.length < 5 && nextADeck.length > 0) {
          nextAHand.push(nextADeck.shift()!);
        }
        
        // If decks are empty and hands are empty, it's a draw
        if (nextPHand.length === 0 && nextAHand.length === 0) {
          winner = newPHp > newAHp ? 'player' : newAHp > newPHp ? 'ai' : 'draw';
        }
      }

      return {
        ...prev,
        playerHp: newPHp,
        aiHp: newAHp,
        playerHand: nextPHand,
        aiHand: nextAHand,
        playerDeck: nextPDeck,
        aiDeck: nextADeck,
        log: [...prev.log, logMsg],
        winner: winner as any,
      };
    });
  };

  const getGlowColor = (element: Element) => {
    switch(element) {
      case '火': return 'rgba(239, 68, 68, 0.8)';
      case '水': return 'rgba(96, 165, 250, 0.8)';
      case '土': return 'rgba(16, 185, 129, 0.8)';
      case '风': return 'rgba(226, 232, 240, 0.8)';
      default: return 'rgba(255, 255, 255, 0)';
    }
  };

  const playerCardVariants = {
    initial: { scale: 0, rotate: -20, x: -50, opacity: 0, boxShadow: '0px 0px 0px rgba(0,0,0,0)' },
    idle: { scale: 1.2, rotate: 0, x: 0, y: 0, opacity: 1, boxShadow: '0px 0px 0px rgba(0,0,0,0)', transition: { type: 'spring', stiffness: 200, damping: 20 } },
    skill: (element: Element) => {
      const glow = getGlowColor(element);
      const glowAnim = ['0px 0px 0px rgba(0,0,0,0)', `0px 0px 40px ${glow}`, '0px 0px 0px rgba(0,0,0,0)'];
      switch(element) {
        case '火': return { x: [0, -20, 20, -20, 20, 0], boxShadow: glowAnim, transition: { duration: 0.5 } };
        case '水': return { y: [0, -30, 0], boxShadow: glowAnim, transition: { duration: 0.8, ease: "easeInOut" } };
        case '土': return { y: [0, -20, 0], scale: [1.2, 1.3, 1.2], boxShadow: glowAnim, transition: { duration: 0.5, ease: "easeIn" } };
        case '风': return { rotate: [0, 15, -15, 0], boxShadow: glowAnim, transition: { duration: 0.6 } };
        default: return { scale: 1.2 };
      }
    },
    clash: { x: 40, scale: 1.1, rotate: 5, boxShadow: '0px 0px 0px rgba(0,0,0,0)', transition: { type: 'spring', stiffness: 300 } },
    player_win: { x: [40, 150, 0], scale: [1.1, 1.5, 1.2], zIndex: 30, transition: { duration: 0.6, times: [0, 0.3, 1] } },
    ai_win: { x: [40, 20, 40, 20, 40, 0], rotate: [5, -15, 15, -15, 15, 0], scale: [1.1, 0.9, 0.9, 0.9, 0.9, 1.2], transition: { duration: 0.6 } },
    tie: { x: [40, -20, 0], scale: [1.1, 1.1, 1.2], transition: { duration: 0.5 } }
  };

  const aiCardVariants = {
    initial: { scale: 0, rotate: 20, x: 50, opacity: 0, boxShadow: '0px 0px 0px rgba(0,0,0,0)' },
    idle: { scale: 1.2, rotate: 0, x: 0, y: 0, opacity: 1, boxShadow: '0px 0px 0px rgba(0,0,0,0)', transition: { type: 'spring', stiffness: 200, damping: 20 } },
    skill: (element: Element) => {
      const glow = getGlowColor(element);
      const glowAnim = ['0px 0px 0px rgba(0,0,0,0)', `0px 0px 40px ${glow}`, '0px 0px 0px rgba(0,0,0,0)'];
      switch(element) {
        case '火': return { x: [0, 20, -20, 20, -20, 0], boxShadow: glowAnim, transition: { duration: 0.5 } };
        case '水': return { y: [0, -30, 0], boxShadow: glowAnim, transition: { duration: 0.8, ease: "easeInOut" } };
        case '土': return { y: [0, -20, 0], scale: [1.2, 1.3, 1.2], boxShadow: glowAnim, transition: { duration: 0.5, ease: "easeIn" } };
        case '风': return { rotate: [0, -15, 15, 0], boxShadow: glowAnim, transition: { duration: 0.6 } };
        default: return { scale: 1.2 };
      }
    },
    clash: { x: -40, scale: 1.1, rotate: -5, boxShadow: '0px 0px 0px rgba(0,0,0,0)', transition: { type: 'spring', stiffness: 300 } },
    ai_win: { x: [-40, -150, 0], scale: [1.1, 1.5, 1.2], zIndex: 30, transition: { duration: 0.6, times: [0, 0.3, 1] } },
    player_win: { x: [-40, -20, -40, -20, -40, 0], rotate: [-5, 15, -15, 15, -15, 0], scale: [1.1, 0.9, 0.9, 0.9, 0.9, 1.2], transition: { duration: 0.6 } },
    tie: { x: [-40, 20, 0], scale: [1.1, 1.1, 1.2], transition: { duration: 0.5 } }
  };

  const handleSaveCardImage = (cardId: string, imageUrl: string) => {
    setGameState(prev => {
      const updateCard = (c: Card) => c.id === cardId ? { ...c, imageUrl } : c;
      return {
        ...prev,
        playerHand: prev.playerHand.map(updateCard),
        playerDeck: prev.playerDeck.map(updateCard),
      };
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col items-center justify-between p-4 sm:p-8 overflow-hidden relative">
      {/* AI Area */}
      <div className="w-full max-w-5xl flex flex-col items-center gap-4">
        <div className="flex items-center gap-6 bg-slate-900/80 px-6 py-3 rounded-2xl border border-slate-800 shadow-xl">
          <div className="flex flex-col items-center">
            <span className="text-sm text-slate-400 font-bold uppercase tracking-widest">AI 对手</span>
            <motion.div 
              key={gameState.aiHp}
              initial={{ scale: 1.5, color: '#ef4444' }}
              animate={{ scale: 1, color: '#f87171' }}
              className="flex items-center gap-2 text-2xl font-black text-red-400"
            >
              <Shield size={24} /> {gameState.aiHp} HP
            </motion.div>
          </div>
          <div className="h-12 w-px bg-slate-700" />
          <div className="flex flex-col items-center">
            <span className="text-xs text-slate-500">牌库</span>
            <span className="font-mono text-lg">{gameState.aiDeck.length}</span>
          </div>
        </div>

        <div className="flex justify-center gap-2 sm:gap-4 h-36 sm:h-48">
          <AnimatePresence>
            {gameState.aiHand.map((card, i) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: -50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ delay: i * 0.1 }}
              >
                <CardView card={card} hidden={true} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Battlefield */}
      <div className="flex-1 w-full max-w-5xl flex items-center justify-center my-8 relative">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
          <Zap size={300} className="text-indigo-500" />
        </div>
        
        <div className="flex items-center justify-center gap-8 sm:gap-24 w-full z-10">
          <div className="w-32 sm:w-40 h-48 sm:h-60 rounded-2xl border-2 border-dashed border-slate-700 flex items-center justify-center bg-slate-900/50 relative">
            <AnimatePresence>
              {gameState.playerPlayedCard && (
                <>
                  <ParticleBurst key={`p-burst-${gameState.playerPlayedCard.id}`} element={gameState.playerPlayedCard.element} isPlayer={true} trigger={combatAnim} />
                  <motion.div
                    custom={gameState.playerPlayedCard.element}
                    variants={playerCardVariants}
                    initial="initial"
                    animate={combatAnim}
                    exit={{ scale: 0, opacity: 0 }}
                    className="absolute z-20 rounded-xl"
                  >
                    <CardView card={gameState.playerPlayedCard} />
                  </motion.div>
                </>
              )}
            </AnimatePresence>
            {!gameState.playerPlayedCard && <span className="text-slate-600 font-medium">你的卡牌</span>}
          </div>

          <div className="text-4xl font-black text-slate-700 italic">VS</div>

          <div className="w-32 sm:w-40 h-48 sm:h-60 rounded-2xl border-2 border-dashed border-slate-700 flex items-center justify-center bg-slate-900/50 relative">
            <AnimatePresence>
              {gameState.aiPlayedCard && (
                <>
                  <ParticleBurst key={`a-burst-${gameState.aiPlayedCard.id}`} element={gameState.aiPlayedCard.element} isPlayer={false} trigger={combatAnim} />
                  <motion.div
                    custom={gameState.aiPlayedCard.element}
                    variants={aiCardVariants}
                    initial="initial"
                    animate={combatAnim}
                    exit={{ scale: 0, opacity: 0 }}
                    className="absolute z-20 rounded-xl"
                  >
                    <CardView card={gameState.aiPlayedCard} />
                  </motion.div>
                </>
              )}
            </AnimatePresence>
            {!gameState.aiPlayedCard && <span className="text-slate-600 font-medium">AI 卡牌</span>}
          </div>
        </div>

        {/* Game Log Overlay */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 bg-slate-900/90 border border-slate-700 px-6 py-3 rounded-full shadow-2xl backdrop-blur-sm z-30 max-w-2xl w-full text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={gameState.log.length}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-sm sm:text-base font-medium text-indigo-200"
            >
              {gameState.log[gameState.log.length - 1]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Player Area */}
      <div className="w-full max-w-5xl flex flex-col items-center gap-4">
        <div className="flex justify-between items-center w-full px-2 sm:px-8">
          
          {/* Draw Pile */}
          <div className="flex-1 flex justify-start hidden sm:flex">
            <div className="flex flex-col items-center">
              <motion.div 
                whileHover={gameState.playerHand.length < 5 && gameState.playerDeck.length > 0 && gameState.turnPhase === 'player_select' ? { y: -5, scale: 1.05 } : {}}
                whileTap={gameState.playerHand.length < 5 && gameState.playerDeck.length > 0 && gameState.turnPhase === 'player_select' ? { scale: 0.95 } : {}}
                onClick={drawCard}
                className={`w-20 h-32 sm:w-28 sm:h-40 rounded-xl bg-slate-800 border-2 border-slate-600 flex flex-col items-center justify-center shadow-md relative ${gameState.playerHand.length < 5 && gameState.playerDeck.length > 0 && gameState.turnPhase === 'player_select' ? 'cursor-pointer ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-900' : 'opacity-70 cursor-not-allowed'}`}
              >
                {gameState.playerDeck.length > 0 ? (
                  <>
                    <div className="w-12 h-20 sm:w-16 sm:h-24 border-2 border-slate-600 rounded-lg opacity-50 flex items-center justify-center bg-slate-700/50">
                      <div className="w-6 h-6 rounded-full bg-slate-600" />
                    </div>
                    <div className="absolute -bottom-3 bg-slate-900 border border-slate-700 px-3 py-1 rounded-full text-xs font-bold">
                      {gameState.playerDeck.length}
                    </div>
                  </>
                ) : (
                  <span className="text-slate-500 font-bold text-sm">空</span>
                )}
              </motion.div>
              <span className="mt-4 text-xs text-slate-400 font-bold uppercase tracking-widest">点击抽牌</span>
            </div>
          </div>

          {/* Hand */}
          <div className="flex justify-center gap-2 sm:gap-4 h-36 sm:h-48">
            <AnimatePresence>
              {gameState.playerHand.map((card, i) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <CardView 
                    card={card} 
                    onClick={() => playCard(card)}
                    onEdit={(c) => setEditingCard(c)}
                    disabled={gameState.turnPhase !== 'player_select'}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="flex-1 flex justify-end sm:hidden">
            {/* Mobile Draw Pile (smaller) */}
            <motion.div 
              whileTap={gameState.playerHand.length < 5 && gameState.playerDeck.length > 0 && gameState.turnPhase === 'player_select' ? { scale: 0.95 } : {}}
              onClick={drawCard}
              className={`w-16 h-24 rounded-xl bg-slate-800 border-2 border-slate-600 flex flex-col items-center justify-center shadow-md relative ${gameState.playerHand.length < 5 && gameState.playerDeck.length > 0 && gameState.turnPhase === 'player_select' ? 'cursor-pointer ring-2 ring-indigo-400' : 'opacity-70 cursor-not-allowed'}`}
            >
              <span className="text-xs font-bold text-slate-400">抽牌</span>
              <div className="absolute -bottom-2 bg-slate-900 border border-slate-700 px-2 py-0.5 rounded-full text-[10px] font-bold">
                {gameState.playerDeck.length}
              </div>
            </motion.div>
          </div>
          
          <div className="flex-1 hidden sm:block"></div>
        </div>

        <div className="flex items-center gap-6 bg-slate-900/80 px-6 py-3 rounded-2xl border border-slate-800 shadow-xl">
          <div className="flex flex-col items-center">
            <span className="text-sm text-slate-400 font-bold uppercase tracking-widest">你</span>
            <motion.div 
              key={gameState.playerHp}
              initial={{ scale: 1.5, color: '#ef4444' }}
              animate={{ scale: 1, color: '#34d399' }}
              className="flex items-center gap-2 text-2xl font-black text-emerald-400"
            >
              <Shield size={24} /> {gameState.playerHp} HP
            </motion.div>
          </div>
          <div className="h-12 w-px bg-slate-700" />
          <div className="flex flex-col items-center">
            <span className="text-xs text-slate-500">牌库</span>
            <span className="font-mono text-lg">{gameState.playerDeck.length}</span>
          </div>
        </div>
      </div>

      {/* Game Over Overlay */}
      <AnimatePresence>
        {gameState.winner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-slate-900 border border-slate-700 p-8 rounded-3xl shadow-2xl flex flex-col items-center gap-6 max-w-md w-full mx-4"
            >
              <h2 className="text-5xl font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                {gameState.winner === 'player' ? '胜利！' : gameState.winner === 'ai' ? '失败' : '平局'}
              </h2>
              <p className="text-slate-300 text-center text-lg">
                {gameState.winner === 'player' 
                  ? '你击败了 AI 游戏大师！' 
                  : gameState.winner === 'ai' 
                    ? 'AI 游戏大师击败了你。' 
                    : '罕见的僵局！'}
              </p>
              <button
                onClick={startNewGame}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors shadow-lg shadow-indigo-500/30"
              >
                <RefreshCw size={24} /> 再玩一次
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Chatbot gameState={gameState} />

      <AnimatePresence>
        {editingCard && (
          <CardEditor 
            card={editingCard} 
            onClose={() => setEditingCard(null)} 
            onSave={handleSaveCardImage} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
