import React from 'react';
import { Icons } from './Icons';
import { ViewState } from '../types';

interface BottomNavProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  onAddClick: () => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ currentView, onChangeView, onAddClick }) => {
  return (
    <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-[380px] bg-bg-card/80 backdrop-blur-xl border border-white/5 rounded-full px-2 py-2 flex justify-between items-center shadow-2xl z-50">
      
      <button 
        onClick={() => onChangeView(ViewState.HOME)}
        className={`w-12 h-12 flex items-center justify-center rounded-full transition-all duration-300 ${currentView === ViewState.HOME ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}`}
      >
        <Icons.Home size={24} strokeWidth={currentView === ViewState.HOME ? 2.5 : 2} />
      </button>

      <button 
        onClick={() => onChangeView(ViewState.STATS)}
        className={`w-12 h-12 flex items-center justify-center rounded-full transition-all duration-300 ${currentView === ViewState.STATS ? 'shadow-skeuo-inner text-primary' : 'text-slate-500 hover:text-slate-300'}`}
      >
        <Icons.BarChart size={24} strokeWidth={currentView === ViewState.STATS ? 2.5 : 2} />
      </button>

      {/* Floating Action Button */}
      <button 
        onClick={onAddClick}
        className="w-14 h-14 bg-primary rounded-full flex items-center justify-center text-white shadow-[0_8px_20px_rgba(19,127,236,0.5)] -mt-8 hover:scale-105 active:scale-95 transition-transform mx-1"
      >
        <Icons.Plus size={32} strokeWidth={3} />
      </button>

      <button 
        onClick={() => onChangeView(ViewState.COMPARISON)}
        className={`w-12 h-12 flex items-center justify-center rounded-full transition-all duration-300 ${currentView === ViewState.COMPARISON ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}`}
      >
        <Icons.Waves size={24} strokeWidth={currentView === ViewState.COMPARISON ? 2.5 : 2} />
      </button>

      <button 
        onClick={() => onChangeView(ViewState.PROFILE)}
        className={`w-12 h-12 flex items-center justify-center rounded-full transition-all duration-300 ${currentView === ViewState.PROFILE ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}`}
      >
        <Icons.User size={24} strokeWidth={currentView === ViewState.PROFILE ? 2.5 : 2} />
      </button>
    </nav>
  );
};

export default BottomNav;