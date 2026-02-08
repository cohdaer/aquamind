import React, { useState, useEffect } from 'react';
import { ViewState, WaterLog } from './types';
import WaterBottle from './components/WaterBottle';
import BottomNav from './components/BottomNav';
import AuthPage from './components/AuthPage';
import { Icons } from './components/Icons';
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from 'recharts';

// Supabase Hooks
import { useAuth } from './hooks/useAuth';
import { useProfile } from './hooks/useProfile';
import { useWaterLogs } from './hooks/useWaterLogs';
import { useStats } from './hooks/useStats';

// --- Reusable Modal Component ---
const Modal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-bg-card border border-white/10 w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">{title}</h3>
          <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
            <Icons.X size={20} className="text-slate-400" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// --- Loading Spinner ---
const LoadingSpinner: React.FC = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-bg-dark">
    <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin mb-4"></div>
    <p className="text-slate-400 text-sm">加载中...</p>
  </div>
);

// --- Home View ---
const HomeView: React.FC<{
  current: number;
  goal: number;
  presets: number[];
  onAdd: (amount: number) => void;
  onEditGoal: () => void;
}> = ({ current, goal, presets, onAdd, onEditGoal }) => {
  return (
    <div className="flex flex-col h-full w-full pb-28 pt-6 px-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-2">
        <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-bg-card shadow-skeuo-raised active:shadow-skeuo-pressed transition-shadow cursor-pointer">
          <Icons.User className="text-gray-400" size={20} />
        </div>
        <h2 className="text-gray-200 text-lg font-bold tracking-tight">饮水追踪</h2>
        <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-bg-card shadow-skeuo-raised active:shadow-skeuo-pressed transition-shadow cursor-pointer">
          <Icons.Settings className="text-gray-400" size={20} />
        </div>
      </div>

      {/* Info Header */}
      <div className="flex flex-col items-center mt-4">
        <span className="text-gray-400 text-sm font-medium mb-1">当前已喝</span>
        <h1 className="text-white text-5xl font-extrabold tracking-tight mb-2">
          {current}<span className="text-2xl ml-1 text-primary">ml</span>
        </h1>
        <button
          onClick={onEditGoal}
          className="px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 hover:bg-primary/20 transition-colors active:scale-95"
        >
          <p className="text-primary text-xs font-bold flex items-center gap-1">
            今日目标: {goal}ml <Icons.ChevronRight size={12} />
          </p>
        </button>
      </div>

      {/* Visual */}
      <WaterBottle current={current} goal={goal} />

      {/* Quick Actions */}
      <div className="flex justify-between items-center mb-12 px-4">
        {presets.map((amt) => (
          <button
            key={amt}
            onClick={() => onAdd(amt)}
            className="flex flex-col items-center gap-2 group active:scale-95 transition-transform"
          >
            <div className="w-14 h-14 rounded-2xl bg-bg-card shadow-skeuo-inner flex items-center justify-center text-gray-400 group-hover:text-primary transition-colors">
              <span className="text-sm font-bold">{amt}</span>
            </div>
            <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">ml</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// --- Stats View ---
const StatsView: React.FC<{
  logs: WaterLog[];
  weeklyData: { name: string; ml: number }[];
  monthlyData: { name: string; ml: number }[];
  totalVolume: number;
  completionRate: number;
}> = ({ logs, weeklyData, monthlyData, totalVolume, completionRate }) => {
  const [period, setPeriod] = useState<'WEEK' | 'MONTH'>('WEEK');

  const currentData = period === 'WEEK' ? weeklyData : monthlyData;
  const currentTotal = period === 'WEEK'
    ? weeklyData.reduce((sum, d) => sum + d.ml, 0).toLocaleString()
    : monthlyData.reduce((sum, d) => sum + d.ml, 0).toLocaleString();
  const trendLabel = period === 'WEEK' ? 'Last 7 Days' : 'Last 30 Days';

  return (
    <div className="flex flex-col h-full w-full pb-28 pt-6 px-4 overflow-y-auto">
      {/* Header */}
      <header className="flex items-center justify-between mb-6 sticky top-0 z-10 bg-bg-dark pb-2">
        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-bg-card shadow-skeuo-raised">
          <Icons.ChevronLeft size={20} className="text-primary" />
        </div>
        <h2 className="text-white text-lg font-bold flex-1 text-center pr-10">数据统计中心</h2>
      </header>

      {/* Toggle */}
      <div className="mb-6 p-1.5 rounded-xl bg-bg-card shadow-skeuo-inner flex">
        <button
          onClick={() => setPeriod('WEEK')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-bold tracking-wider transition-all duration-300 ${period === 'WEEK' ? 'bg-gradient-to-br from-[#182631] to-[#142029] shadow-skeuo-raised text-white' : 'text-slate-400 hover:text-slate-300'}`}
        >
          周统计
        </button>
        <button
          onClick={() => setPeriod('MONTH')}
          className={`flex-1 py-2.5 rounded-lg text-sm font-bold tracking-wider transition-all duration-300 ${period === 'MONTH' ? 'bg-gradient-to-br from-[#182631] to-[#142029] shadow-skeuo-raised text-white' : 'text-slate-400 hover:text-slate-300'}`}
        >
          月平均
        </button>
      </div>

      {/* Hero Chart */}
      <div className="mb-6 rounded-3xl bg-bg-card shadow-skeuo-raised p-6 relative overflow-hidden min-h-[280px]">
        <div className="flex justify-between items-start mb-4 relative z-10">
          <div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">饮水趋势 ({trendLabel})</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-white text-3xl font-extrabold">{currentTotal}<span className="text-base font-medium ml-1">ml</span></h3>
              <span className="flex items-center text-emerald-400 text-xs font-bold bg-emerald-400/10 px-1.5 py-0.5 rounded">
                <Icons.TrendingUp size={12} className="mr-1" /> 12%
              </span>
            </div>
          </div>
          <div className="bg-bg-dark/50 shadow-skeuo-inner rounded-full px-3 py-1 flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-primary shadow-glow animate-pulse"></div>
            <span className="text-[10px] text-primary font-bold">LIVE</span>
          </div>
        </div>

        <div className="h-48 w-full -ml-2 -mb-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={currentData}>
              <defs>
                <linearGradient id="colorMl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#137fec" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#137fec" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{ backgroundColor: '#16232d', borderColor: '#1e2f3d', borderRadius: '8px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Area
                type="monotone"
                dataKey="ml"
                stroke="#137fec"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorMl)"
                animationDuration={1000}
              />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} interval={0} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="rounded-2xl bg-bg-card shadow-skeuo-inner p-5 flex flex-col gap-2">
          <Icons.Droplets className="text-primary mb-1" size={24} />
          <p className="text-slate-400 text-[10px] font-bold tracking-wider">摄入总量</p>
          <p className="text-white text-2xl font-bold">{(totalVolume / 1000).toFixed(1)}<span className="text-sm font-medium ml-0.5 text-slate-500">L</span></p>
          <div className="flex items-center text-emerald-400 text-[10px] font-bold">
            <span className="mr-1">↑</span> 较上周 +5%
          </div>
        </div>

        <div className="rounded-2xl bg-bg-card shadow-skeuo-raised p-5 flex flex-col gap-2">
          <Icons.Award className="text-orange-400 mb-1" size={24} />
          <p className="text-slate-400 text-[10px] font-bold tracking-wider">完成率</p>
          <p className="text-white text-2xl font-bold">{completionRate}<span className="text-sm font-medium ml-0.5 text-slate-500">%</span></p>
          <div className="flex items-center text-orange-400 text-[10px] font-bold">
            <span className="mr-1">↓</span> 较上周 -2%
          </div>
        </div>
      </div>

      {/* Logs */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-white text-lg font-bold">最近记录</h3>
          <button className="text-primary text-xs font-bold tracking-widest uppercase hover:text-primary/80">查看更多</button>
        </div>
        <div className="flex flex-col gap-4">
          {logs.slice(0, 5).map((log) => (
            <div key={log.id} className="rounded-2xl bg-bg-card shadow-skeuo-raised p-4 flex items-center gap-4 active:scale-[0.98] transition-transform">
              <div className="w-10 h-10 rounded-xl bg-bg-dark shadow-skeuo-inner flex items-center justify-center text-primary">
                {log.icon === 'coffee' ? <Icons.Coffee size={20} /> : <Icons.Droplets size={20} />}
              </div>
              <div className="flex-1">
                <p className="text-white text-sm font-bold">{log.beverage}</p>
                <p className="text-slate-500 text-[10px] font-bold">{log.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <div className="text-right">
                <p className="text-white font-bold">{log.amount}ml</p>
                <p className="text-emerald-400 text-[10px] font-bold">Hydrating</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Comparison/West Lake View ---
const ComparisonView: React.FC<{ logs: WaterLog[], current: number }> = ({ logs, current }) => {
  const WEST_LAKE_ML = 14290000 * 1000000;
  const totalVolume = logs.reduce((acc, log) => acc + log.amount, 0) + current;
  const displayVolume = totalVolume;
  const ratio = displayVolume / WEST_LAKE_ML;

  return (
    <div className="flex flex-col h-full w-full pb-32 pt-6 px-4 overflow-y-auto custom-scrollbar">
      <header className="flex items-center justify-between mb-6 sticky top-0 z-20 bg-bg-dark/95 backdrop-blur-sm pb-2">
        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-bg-card shadow-skeuo-raised">
          <Icons.ChevronLeft size={20} className="text-primary" />
        </div>
        <h2 className="text-white text-lg font-bold flex-1 text-center pr-10">趣味换算</h2>
      </header>

      {/* Main West Lake Card */}
      <div className="w-full min-h-[320px] rounded-[40px] bg-gradient-to-b from-[#112033] to-[#0d141c] shadow-skeuo-raised border border-white/5 p-8 mb-8 relative overflow-hidden flex flex-col items-center justify-between group shrink-0">
        <div className="absolute top-0 inset-x-0 h-32 bg-primary/5 blur-[60px] rounded-full"></div>

        <div className="relative z-10 w-20 h-20 rounded-2xl bg-[#0f1923] shadow-skeuo-inner flex items-center justify-center text-primary mb-4 border border-white/5">
          <Icons.Waves size={36} strokeWidth={1.5} />
        </div>

        <div className="relative z-10 flex flex-col items-center mb-6">
          <span className="text-slate-400 text-xs font-bold tracking-widest uppercase mb-2">当前饮水总量</span>
          <div className="flex items-baseline">
            <span className="text-5xl font-black text-white tracking-tight">{displayVolume.toLocaleString()}</span>
            <span className="text-lg font-bold text-slate-500 ml-1">ml</span>
          </div>
        </div>

        <div className="w-12 h-1 bg-white/10 rounded-full mb-6"></div>

        <div className="relative z-10 text-center">
          <p className="text-slate-400 text-xs font-bold mb-1">相当于喝掉了</p>
          <div className="flex items-center justify-center gap-1">
            <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
              {ratio.toFixed(10)}
            </span>
            <span className="text-sm font-bold text-slate-500 mt-1">个西湖</span>
          </div>
        </div>
      </div>

      <h3 className="text-white text-base font-bold mb-4 pl-1">更多趣味数据</h3>

      <div className="flex flex-col gap-4 pb-4">
        <div className="w-full bg-bg-card/50 border border-white/5 rounded-2xl p-4 flex items-center gap-4 shadow-sm hover:bg-bg-card transition-colors">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 shrink-0">
            <Icons.Cloud size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-0.5">标准浴缸 (150L)</p>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-white">{(displayVolume / (150 * 1000)).toFixed(4)}</span>
              <span className="text-xs font-bold text-slate-600">个</span>
            </div>
          </div>
          <Icons.ChevronRight size={16} className="text-slate-700" />
        </div>

        <div className="w-full bg-bg-card/50 border border-white/5 rounded-2xl p-4 flex items-center gap-4 shadow-sm hover:bg-bg-card transition-colors">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0">
            <Icons.Droplets size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-0.5">奥运泳池 (2500吨)</p>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-white">{(displayVolume / (2500000 * 1000)).toFixed(8)}</span>
              <span className="text-xs font-bold text-slate-600">个</span>
            </div>
          </div>
          <Icons.ChevronRight size={16} className="text-slate-700" />
        </div>

        <div className="w-full bg-bg-card/50 border border-white/5 rounded-2xl p-4 flex items-center gap-4 shadow-sm hover:bg-bg-card transition-colors">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
            <Icons.Coffee size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-0.5">矿泉水瓶 (500ml)</p>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-white">{(displayVolume / 500).toFixed(1)}</span>
              <span className="text-xs font-bold text-slate-600">瓶</span>
            </div>
          </div>
          <Icons.ChevronRight size={16} className="text-slate-700" />
        </div>

        <div className="w-full bg-bg-card/50 border border-white/5 rounded-2xl p-4 flex items-center gap-4 shadow-sm hover:bg-bg-card transition-colors">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 shrink-0">
            <Icons.Coffee size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-0.5">大杯奶茶 (700ml)</p>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-white">{(displayVolume / 700).toFixed(1)}</span>
              <span className="text-xs font-bold text-slate-600">杯</span>
            </div>
          </div>
          <Icons.ChevronRight size={16} className="text-slate-700" />
        </div>
      </div>
    </div>
  );
};

// --- Profile View ---
const ProfileView: React.FC<{
  userName: string;
  dailyGoal: number;
  presets: number[];
  currentIntake: number;
  onEditProfile: () => void;
  onEditGoal: () => void;
  onEditPresets: () => void;
  onSignOut: () => void;
}> = ({ userName, dailyGoal, presets, currentIntake, onEditProfile, onEditGoal, onEditPresets, onSignOut }) => {
  const completionPercent = Math.round((currentIntake / dailyGoal) * 100);

  return (
    <div className="flex flex-col h-full w-full pb-28 pt-6 px-4 overflow-y-auto">
      <header className="flex items-center justify-between mb-6">
        <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-bg-card shadow-skeuo-inner text-slate-400">
          <Icons.ChevronLeft size={20} />
        </button>
        <h1 className="text-lg font-bold">个人中心</h1>
        <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-bg-card shadow-skeuo-inner text-primary">
          <Icons.Settings size={20} />
        </button>
      </header>

      {/* Avatar */}
      <div className="flex flex-col items-center mb-8">
        <div className="relative p-1 rounded-full bg-gradient-to-br from-primary/20 to-transparent shadow-skeuo-raised">
          <div
            className="w-28 h-28 rounded-full shadow-skeuo-inner border-4 border-[#1c2a38] bg-cover bg-center"
            style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuAZoIRcyrnNBdPf0OH7P34CMghRzY3oLV5XYVAgw1G4ayI6TZ3fT6A3V_00M4rUVxITh-UvCBAtE2Wjk3aHKr2xAFjP5Am3UXnV_e1qt8ifmOxaODW-0yxld3jdUw4XvwKvkJIEoeMmjE9HGOFQTdVPZ806RAkDk2BkCm5q-NnpiGwfzxe5ib3cOFXQLod1wINsHUpbNDMrF3mSObKNk8mCCXaWkSiP1n4tNWkIijjZKzmDpb8a2PS02tJtfks-Cicdd9uaXwVju9DZ')` }}
          ></div>
          <div className="absolute bottom-1 right-1 bg-primary p-1.5 rounded-full border-2 border-[#101922] shadow-lg">
            <Icons.CheckCircle size={12} className="text-white" />
          </div>
        </div>
        <div className="mt-4 text-center">
          <h2 className="text-2xl font-bold">{userName}</h2>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full border border-primary/20 uppercase tracking-wider">Premium</span>
            <p className="text-slate-400 text-sm">已连续坚持饮水 128 天</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <div className="flex flex-col gap-1 rounded-xl bg-white/[0.03] backdrop-blur-md border border-white/5 p-3 items-center text-center shadow-skeuo-raised">
          <Icons.Droplets className="text-primary mb-1" size={20} />
          <p className="text-xl font-bold">{dailyGoal}</p>
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">今日目标</p>
        </div>
        <div className="flex flex-col gap-1 rounded-xl bg-primary/5 border border-primary/20 p-3 items-center text-center shadow-skeuo-inner">
          <Icons.Coffee className="text-primary mb-1" size={20} />
          <p className="text-xl font-bold text-primary">{currentIntake}</p>
          <p className="text-primary/60 text-[10px] font-bold uppercase tracking-widest">目前进度</p>
        </div>
        <div className="flex flex-col gap-1 rounded-xl bg-white/[0.03] backdrop-blur-md border border-white/5 p-3 items-center text-center shadow-skeuo-raised">
          <Icons.Award className="text-primary mb-1" size={20} />
          <p className="text-xl font-bold">{completionPercent}%</p>
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">完成率</p>
        </div>
      </div>

      {/* Menu List */}
      <div className="flex flex-col gap-4">
        <Section title="账户设置">
          <MenuItem
            icon={Icons.User}
            title="个人资料"
            subtitle="修改头像、昵称及健康档案"
            onClick={onEditProfile}
          />
          <MenuItem icon={Icons.Bell} title="提醒设置" subtitle="智能提醒时间与频率" hasSwitch />
        </Section>

        <Section title="饮水计划">
          <MenuItem
            icon={Icons.Target}
            title="饮水目标"
            subtitle={`${dailyGoal}ml • 每日固定目标`}
            onClick={onEditGoal}
          />
          <MenuItem
            icon={Icons.Coffee}
            title="常用杯子"
            subtitle={`设置 ${presets.join('ml, ')}ml`}
            onClick={onEditPresets}
          />
        </Section>

        <Section title="应用">
          <MenuItem
            icon={Icons.Cloud}
            title="数据同步"
            subtitle="连接 Apple Health 或华为运动健康"
            onClick={() => alert("Syncing with cloud...")}
          />
        </Section>

        <button
          onClick={onSignOut}
          className="mt-4 py-4 px-6 rounded-xl shadow-skeuo-raised border border-red-500/20 text-red-500 font-bold text-sm bg-red-500/5 hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2"
        >
          <Icons.Logout size={18} /> 退出当前账号
        </button>
        <div className="text-center mt-6">
          <p className="text-[10px] text-slate-600 uppercase tracking-[0.2em]">AquaMind v2.4.0</p>
        </div>
      </div>
    </div>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div>
    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 pl-1">{title}</h3>
    <div className="flex flex-col gap-3">{children}</div>
  </div>
);

const MenuItem: React.FC<{ icon: any, title: string, subtitle: string, hasSwitch?: boolean, onClick?: () => void }> = ({ icon: Icon, title, subtitle, hasSwitch, onClick }) => (
  <div onClick={onClick} className="flex items-center gap-4 bg-white/[0.03] backdrop-blur-md border border-white/5 p-4 rounded-xl shadow-skeuo-raised hover:bg-white/5 transition-colors cursor-pointer group active:scale-[0.99]">
    <div className="bg-slate-800/50 p-2 rounded-lg shadow-skeuo-inner text-primary group-hover:text-white transition-colors">
      <Icon size={20} />
    </div>
    <div className="flex-1">
      <p className="text-sm font-semibold text-white">{title}</p>
      <p className="text-[11px] text-slate-500">{subtitle}</p>
    </div>
    {hasSwitch ? (
      <div className="w-10 h-5 bg-primary/20 rounded-full relative shadow-skeuo-inner">
        <div className="absolute right-1 top-1 w-3 h-3 bg-primary rounded-full shadow-lg"></div>
      </div>
    ) : (
      <Icons.ChevronRight size={16} className="text-slate-600" />
    )}
  </div>
);

// --- Main App Component ---

const App: React.FC = () => {
  // 认证状态
  const { user, loading: authLoading, signIn, signUp, signOut } = useAuth();

  // 用户资料
  const { profile, loading: profileLoading, updateProfile } = useProfile(user?.id);

  // 饮水记录
  const { logs, todayTotal, addLog, loading: logsLoading } = useWaterLogs(user?.id);

  // 统计数据
  const { weeklyData, monthlyData, totalVolume, completionRate } = useStats(user?.id, profile?.daily_goal || 2000);

  // 视图状态
  const [view, setView] = useState<ViewState>(ViewState.HOME);

  // Modal 状态
  const [activeModal, setActiveModal] = useState<'GOAL' | 'CUSTOM_ADD' | 'PROFILE' | 'PRESETS' | null>(null);
  const [tempValue, setTempValue] = useState("");
  const [tempPresets, setTempPresets] = useState(["", "", ""]);

  // 便捷获取数据
  const dailyGoal = profile?.daily_goal || 2000;
  const presets = profile?.presets || [200, 350, 500];
  const userName = profile?.user_name || '用户';

  // 加载状态
  if (authLoading) {
    return <LoadingSpinner />;
  }

  // 未登录显示登录页
  if (!user) {
    return <AuthPage onSignIn={signIn} onSignUp={signUp} />;
  }

  // 资料加载中
  if (profileLoading || logsLoading) {
    return <LoadingSpinner />;
  }

  const handleAddWater = async (amount: number) => {
    await addLog(amount);
    setActiveModal(null);
  };

  const openPresetsModal = () => {
    setTempPresets(presets.map(String));
    setActiveModal('PRESETS');
  };

  const savePresets = async () => {
    const newPresets = tempPresets.map(p => parseInt(p) || 0).filter(p => p > 0);
    if (newPresets.length === 3) {
      await updateProfile({ presets: newPresets });
      setActiveModal(null);
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="flex justify-center bg-bg-dark min-h-screen font-sans">
      <div className="w-full max-w-[430px] h-screen bg-bg-dark relative overflow-hidden flex flex-col shadow-2xl">

        {/* View Content */}
        <main className="flex-1 overflow-hidden relative z-10">
          {view === ViewState.HOME && (
            <HomeView
              current={todayTotal}
              goal={dailyGoal}
              presets={presets}
              onAdd={handleAddWater}
              onEditGoal={() => setActiveModal('GOAL')}
            />
          )}
          {view === ViewState.STATS && (
            <StatsView
              logs={logs}
              weeklyData={weeklyData}
              monthlyData={monthlyData}
              totalVolume={totalVolume}
              completionRate={completionRate}
            />
          )}
          {view === ViewState.COMPARISON && (
            <ComparisonView logs={logs} current={todayTotal} />
          )}
          {view === ViewState.PROFILE && (
            <ProfileView
              userName={userName}
              dailyGoal={dailyGoal}
              presets={presets}
              currentIntake={todayTotal}
              onEditProfile={() => setActiveModal('PROFILE')}
              onEditGoal={() => setActiveModal('GOAL')}
              onEditPresets={openPresetsModal}
              onSignOut={handleSignOut}
            />
          )}
        </main>

        {/* Navigation */}
        <BottomNav
          currentView={view}
          onChangeView={setView}
          onAddClick={() => {
            setTempValue("");
            setActiveModal('CUSTOM_ADD');
          }}
        />

        {/* Modals */}
        <Modal
          isOpen={activeModal === 'GOAL'}
          onClose={() => setActiveModal(null)}
          title="设置每日目标"
        >
          <div className="flex flex-col gap-4">
            <input
              type="number"
              className="w-full bg-bg-dark border border-white/10 rounded-xl p-4 text-white text-lg focus:outline-none focus:border-primary transition-colors"
              placeholder={dailyGoal.toString()}
              onChange={(e) => setTempValue(e.target.value)}
            />
            <button
              onClick={async () => {
                if (tempValue) {
                  await updateProfile({ daily_goal: parseInt(tempValue) });
                }
                setActiveModal(null);
              }}
              className="w-full py-3 bg-primary rounded-xl text-white font-bold shadow-lg active:scale-95 transition-transform"
            >
              保存目标
            </button>
          </div>
        </Modal>

        <Modal
          isOpen={activeModal === 'CUSTOM_ADD'}
          onClose={() => setActiveModal(null)}
          title="自定义补水"
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 bg-bg-dark border border-white/10 rounded-xl p-4">
              <input
                type="number"
                autoFocus
                className="w-full bg-transparent text-white text-2xl font-bold focus:outline-none placeholder:text-slate-600"
                placeholder="0"
                value={tempValue}
                onChange={(e) => setTempValue(e.target.value)}
              />
              <span className="text-slate-500 font-bold">ml</span>
            </div>
            <button
              onClick={() => {
                const val = parseInt(tempValue);
                if (val > 0) handleAddWater(val);
              }}
              className="w-full py-3 bg-primary rounded-xl text-white font-bold shadow-lg active:scale-95 transition-transform"
            >
              添加记录
            </button>
          </div>
        </Modal>

        <Modal
          isOpen={activeModal === 'PROFILE'}
          onClose={() => setActiveModal(null)}
          title="编辑个人资料"
        >
          <div className="flex flex-col gap-4">
            <label className="text-sm text-slate-400 font-bold ml-1">昵称</label>
            <input
              type="text"
              className="w-full bg-bg-dark border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-primary transition-colors"
              placeholder={userName}
              onChange={(e) => setTempValue(e.target.value)}
            />
            <button
              onClick={async () => {
                if (tempValue) {
                  await updateProfile({ user_name: tempValue });
                }
                setActiveModal(null);
              }}
              className="w-full py-3 bg-primary rounded-xl text-white font-bold shadow-lg active:scale-95 transition-transform"
            >
              保存资料
            </button>
          </div>
        </Modal>

        <Modal
          isOpen={activeModal === 'PRESETS'}
          onClose={() => setActiveModal(null)}
          title="设置常用杯子"
        >
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-2">
              {tempPresets.map((p, idx) => (
                <div key={idx} className="flex flex-col gap-2">
                  <label className="text-xs text-slate-500 text-center font-bold">杯型 {idx + 1}</label>
                  <input
                    type="number"
                    className="w-full bg-bg-dark border border-white/10 rounded-xl p-3 text-center text-white focus:outline-none focus:border-primary"
                    value={p}
                    onChange={(e) => {
                      const newP = [...tempPresets];
                      newP[idx] = e.target.value;
                      setTempPresets(newP);
                    }}
                  />
                </div>
              ))}
            </div>
            <button
              onClick={savePresets}
              className="w-full py-3 bg-primary rounded-xl text-white font-bold shadow-lg active:scale-95 transition-transform mt-2"
            >
              更新预设
            </button>
          </div>
        </Modal>

        {/* Background Decor */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0 opacity-30 overflow-hidden">
          <div className="absolute -top-[10%] -right-[10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px]"></div>
          <div className="absolute -bottom-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-blue-900/10 blur-[100px]"></div>
        </div>

      </div>
    </div>
  );
};

export default App;