const IMG = {
  'Lord Shiva': '/gods/lord-shiva.jpg',
  'Lord Hanuman': '/gods/lord-hanuman.jpg',
  'Lord Subramanyam': '/gods/lord-subramanyam.jpg',
  'Lord Ganesha': '/gods/lord-ganesha.jpg',
  'Lord Ayyappa': '/gods/lord-ayyappa.jpg',
  'Lord Sai Baba': '/gods/lord-sai-baba.jpg',
  'Guru Datta': '/gods/guru-datta.jpg',
  'Goddess Lakshmi': '/gods/goddess-lakshmi.jpg',
  'Goddess Durga': '/gods/goddess-durga.jpg',
  'Lord Vishnu': '/gods/lord-vishnu.jpg',
  'Lord Shani': '/gods/lord-shani.jpg',
  'Lord Surya': '/gods/lord-surya.jpg',
};

export const getGodImagePath = (name) => IMG[name] || '/gods/default-temple.jpg';

export const getGodVisual = (name) => {
  const m = {
    'Lord Shiva': { bg: 'linear-gradient(135deg,#1e1b4b,#4c1d95)', pattern: 'radial-gradient(circle at 25% 35%,rgba(129,140,248,.25),transparent 50%)', emoji: '🔱' },
    'Lord Hanuman': { bg: 'linear-gradient(135deg,#7c2d12,#9a3412)', pattern: 'radial-gradient(circle at 30% 40%,rgba(251,191,36,.2),transparent 50%)', emoji: '📿' },
    'Lord Subramanyam': { bg: 'linear-gradient(135deg,#064e3b,#065f46)', pattern: 'radial-gradient(circle at 60% 30%,rgba(52,211,153,.2),transparent 45%)', emoji: '🪔' },
    'Lord Ganesha': { bg: 'linear-gradient(135deg,#78350f,#92400e)', pattern: 'radial-gradient(circle at 40% 50%,rgba(251,191,36,.25),transparent 50%)', emoji: '📿' },
    'Lord Ayyappa': { bg: 'linear-gradient(135deg,#1c1917,#292524)', pattern: 'radial-gradient(circle at 50% 40%,rgba(234,179,8,.2),transparent 50%)', emoji: '🙏' },
    'Lord Sai Baba': { bg: 'linear-gradient(135deg,#fef3c7,#d97706)', pattern: 'radial-gradient(circle at 50% 60%,rgba(255,255,255,.3),transparent 50%)', emoji: '🕯️' },
    'Guru Datta': { bg: 'linear-gradient(135deg,#450a0a,#7f1d1d)', pattern: 'radial-gradient(circle at 35% 45%,rgba(251,146,60,.2),transparent 50%)', emoji: '🔥' },
    'Goddess Lakshmi': { bg: 'linear-gradient(135deg,#831843,#9d174d)', pattern: 'radial-gradient(circle at 60% 35%,rgba(244,114,182,.25),transparent 50%)', emoji: '🪷' },
    'Goddess Durga': { bg: 'linear-gradient(135deg,#581c87,#6b21a8)', pattern: 'radial-gradient(circle at 45% 55%,rgba(232,121,249,.2),transparent 45%)', emoji: '🦁' },
    'Lord Vishnu': { bg: 'linear-gradient(135deg,#1e3a5f,#1d4ed8)', pattern: 'radial-gradient(circle at 50% 30%,rgba(96,165,250,.25),transparent 50%)', emoji: '💫' },
    'Lord Shani': { bg: 'linear-gradient(135deg,#0f172a,#0f172a)', pattern: 'radial-gradient(circle at 40% 50%,rgba(100,116,139,.2),transparent 50%)', emoji: '⚫' },
    'Lord Surya': { bg: 'linear-gradient(135deg,#92400e,#dc2626)', pattern: 'radial-gradient(circle at 50% 40%,rgba(253,224,71,.3),transparent 45%)', emoji: '☀️' },
  };
  return m[name] || { bg: 'linear-gradient(135deg,#92400e,#b45309)', pattern: 'radial-gradient(circle at 50% 50%,rgba(251,191,36,.2),transparent 50%)', emoji: '🙏' };
};