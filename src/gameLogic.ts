import { Card, Element } from './types';

const ELEMENTS: Element[] = ['火', '水', '土', '风'];

export const generateDeck = (size: number): Card[] => {
  return Array.from({ length: size }).map(() => {
    const element = ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)];
    let skillName = '';
    let skillDesc = '';
    
    switch (element) {
      case '火':
        skillName = '燃烧';
        skillDesc = '直接造成2点伤害';
        break;
      case '水':
        skillName = '治愈';
        skillDesc = '恢复2点生命值';
        break;
      case '土':
        skillName = '坚壁';
        skillDesc = '受到的伤害-2';
        break;
      case '风':
        skillName = '顺风';
        skillDesc = '额外抽取1张牌';
        break;
    }

    return {
      id: Math.random().toString(36).substring(7),
      element,
      power: Math.floor(Math.random() * 10) + 1,
      skillName,
      skillDesc,
    };
  });
};

export const getAdvantage = (c1: Element, c2: Element): number => {
  if (c1 === '火' && c2 === '土') return 3;
  if (c1 === '土' && c2 === '水') return 3;
  if (c1 === '水' && c2 === '火') return 3;
  return 0;
};
