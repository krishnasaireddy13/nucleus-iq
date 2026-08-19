import React from 'react';
import { ActiveTabType } from '../Header';
import { Home, Layers, PlusCircle, ScanLine, BookOpen } from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: ActiveTabType;
  setActiveTab: (tab: ActiveTabType) => void;
  onNewProduct: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  onNewProduct,
}) => {
  const items = [
    { id: 'home' as ActiveTabType, label: 'Home', icon: Home },
    { id: 'dashboard' as ActiveTabType, label: 'Audit', icon: Layers },
    { id: 'form' as ActiveTabType, label: 'New', icon: PlusCircle, isPrimary: true },
    { id: 'scan' as ActiveTabType, label: 'Scan', icon: ScanLine },
    { id: 'rules' as ActiveTabType, label: 'Rules', icon: BookOpen },
  ];

  const handleNavClick = (id: ActiveTabType, isPrimary?: boolean) => {
    if (isPrimary) {
      onNewProduct();
    } else {
      setActiveTab(id);
    }
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-950/90 backdrop-blur-2xl border-t border-white/[0.1] px-2 py-1.5 shadow-[0_-10px_30px_rgba(0,0,0,0.8)]">
      <div className="flex items-center justify-around">
        {items.map(({ id, label, icon: Icon, isPrimary }) => {
          const isActive = activeTab === id || (id === 'rules' && activeTab === 'add-rule');

          if (isPrimary) {
            return (
              <button
                key={id}
                onClick={() => handleNavClick(id, true)}
                className="flex flex-col items-center justify-center p-2 rounded-2xl bg-gradient-to-tr from-emerald-600 to-emerald-400 text-slate-950 shadow-glow-emerald -mt-5 border-2 border-slate-950 active:scale-95 transition-all cursor-pointer"
                aria-label="Create New Product"
              >
                <Icon className="w-5 h-5 font-black" />
              </button>
            );
          }

          return (
            <button
              key={id}
              onClick={() => handleNavClick(id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer min-w-[56px] ${
                isActive
                  ? 'text-emerald-400 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-4 h-4 mb-0.5 ${isActive ? 'text-emerald-400 scale-110' : 'text-slate-400'}`} />
              <span className="text-[10px] tracking-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
