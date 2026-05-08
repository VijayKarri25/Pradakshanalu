import { MapPin, Music, ScrollText, Menu } from 'lucide-react';

const tabs = [
  { id: 'map', icon: MapPin, label: 'Track' },
  { id: 'songs', icon: Music, label: 'Songs' },
  { id: 'history', icon: ScrollText, label: 'History' },
  { id: 'menu', icon: Menu, label: 'More' },
];

export default function MobileNav({ page, setPage }) {
  return (
    <div className="flex justify-around items-center w-full py-2">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setPage(tab.id)}
          className={`flex flex-col items-center justify-center px-3 py-1 rounded-lg transition-all ${
            page === tab.id ? 'text-saffron-600 scale-105' : 'text-gray-400'
          }`}
        >
          <tab.icon className={`w-6 h-6 ${page === tab.id ? 'stroke-saffron-600' : 'stroke-current'}`} />
          <span className={`text-[10px] mt-0.5 ${page === tab.id ? 'font-bold text-saffron-700' : ''}`}>
            {tab.label}
          </span>
          <div className={`w-1 h-1 rounded-full mt-0.5 ${page === tab.id ? 'bg-saffron-600 h-5' : 'bg-gray-200'}`} />
        </button>
      ))}
    </div>
  );
}