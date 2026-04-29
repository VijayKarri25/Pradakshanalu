/**
 * Returns a visual configuration for each deity.
 * Uses gradient backgrounds + emoji instead of unreliable external URLs.
 * This ensures the UI always looks beautiful and devotional.
 */
export const getGodVisual = (godName) => {
  const deityMap = {
    'Lord Shiva': {
      bg: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4c1d95 100%)',
      pattern: 'radial-gradient(circle at 25% 35%, rgba(129,140,248,0.25) 0%, transparent 50%), radial-gradient(circle at 75% 70%, rgba(167,139,250,0.15) 0%, transparent 40%)',
      emoji: '🔱',
    },
    'Lord Hanuman': {
      bg: 'linear-gradient(135deg, #7c2d12 0%, #c2410c 50%, #9a3412 100%)',
      pattern: 'radial-gradient(circle at 30% 40%, rgba(251,191,36,0.2) 0%, transparent 50%)',
      emoji: '📿',
    },
    'Lord Subramanyam': {
      bg: 'linear-gradient(135deg, #064e3b 0%, #047857 50%, #065f46 100%)',
      pattern: 'radial-gradient(circle at 60% 30%, rgba(52,211,153,0.2) 0%, transparent 45%)',
      emoji: '🪔',
    },
    'Lord Ganesha': {
      bg: 'linear-gradient(135deg, #78350f 0%, #b45309 50%, #92400e 100%)',
      pattern: 'radial-gradient(circle at 40% 50%, rgba(251,191,36,0.25) 0%, transparent 50%)',
      emoji: '📿',
    },
    'Lord Ayyappa': {
      bg: 'linear-gradient(135deg, #1c1917 0%, #44403c 50%, #292524 100%)',
      pattern: 'radial-gradient(circle at 50% 40%, rgba(234,179,8,0.2) 0%, transparent 50%)',
      emoji: '🙏',
    },
    'Lord Sai Baba': {
      bg: 'linear-gradient(135deg, #fef3c7 0%, #f59e0b 50%, #d97706 100%)',
      pattern: 'radial-gradient(circle at 50% 60%, rgba(255,255,255,0.3) 0%, transparent 50%)',
      emoji: '🕯️',
    },
    'Guru Datta': {
      bg: 'linear-gradient(135deg, #450a0a 0%, #991b1b 50%, #7f1d1d 100%)',
      pattern: 'radial-gradient(circle at 35% 45%, rgba(251,146,60,0.2) 0%, transparent 50%)',
      emoji: '🔥',
    },
    'Goddess Lakshmi': {
      bg: 'linear-gradient(135deg, #831843 0%, #be185d 50%, #9d174d 100%)',
      pattern: 'radial-gradient(circle at 60% 35%, rgba(244,114,182,0.25) 0%, transparent 50%)',
      emoji: '🪷',
    },
    'Goddess Durga': {
      bg: 'linear-gradient(135deg, #581c87 0%, #7e22ce 50%, #6b21a8 100%)',
      pattern: 'radial-gradient(circle at 45% 55%, rgba(232,121,249,0.2) 0%, transparent 45%)',
      emoji: '🦁',
    },
    'Lord Vishnu': {
      bg: 'linear-gradient(135deg, #1e3a5f 0%, #1e40af 50%, #1d4ed8 100%)',
      pattern: 'radial-gradient(circle at 50% 30%, rgba(96,165,250,0.25) 0%, transparent 50%)',
      emoji: '💫',
    },
    'Lord Shani': {
      bg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      pattern: 'radial-gradient(circle at 40% 50%, rgba(100,116,139,0.2) 0%, transparent 50%)',
      emoji: '⚫',
    },
    'Lord Surya': {
      bg: 'linear-gradient(135deg, #92400e 0%, #ea580c 50%, #dc2626 100%)',
      pattern: 'radial-gradient(circle at 50% 40%, rgba(253,224,71,0.3) 0%, transparent 45%)',
      emoji: '☀️',
    },
  };

  return (
    deityMap[godName] || {
      bg: 'linear-gradient(135deg, #92400e 0%, #d97706 50%, #b45309 100%)',
      pattern: 'radial-gradient(circle at 50% 50%, rgba(251,191,36,0.2) 0%, transparent 50%)',
      emoji: '🙏',
    }
  );
};