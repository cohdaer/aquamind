import React from 'react';

interface WaterBottleProps {
  current: number;
  goal: number;
}

const WaterBottle: React.FC<WaterBottleProps> = ({ current, goal }) => {
  const percentage = Math.min(Math.max((current / goal) * 100, 0), 100);

  return (
    <div className="relative flex-1 flex items-center justify-center my-8 w-full">
      {/* Background glow */}
      <div className="absolute w-64 h-64 bg-primary/10 rounded-full blur-[80px]"></div>
      
      {/* Glass Vessel */}
      <div className="relative w-48 h-80 rounded-[48px] border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.01] backdrop-blur-md flex flex-col justify-end overflow-hidden shadow-glass">
        
        {/* Measurement Marks */}
        <div className="absolute left-6 top-10 bottom-10 flex flex-col justify-between items-start opacity-20 pointer-events-none z-10">
          <div className="w-4 h-[1px] bg-white"></div>
          <div className="w-2 h-[1px] bg-white"></div>
          <div className="w-4 h-[1px] bg-white"></div>
          <div className="w-2 h-[1px] bg-white"></div>
          <div className="w-4 h-[1px] bg-white"></div>
          <div className="w-2 h-[1px] bg-white"></div>
          <div className="w-4 h-[1px] bg-white"></div>
        </div>

        {/* Inner Highlight */}
        <div className="absolute inset-0 pointer-events-none z-20">
            <div className="absolute left-4 top-10 bottom-10 w-1 bg-white/5 rounded-full"></div>
            <div className="absolute right-4 top-10 bottom-10 w-0.5 bg-white/5 rounded-full"></div>
        </div>

        {/* Water Liquid */}
        <div 
          className="relative w-full transition-all duration-1000 ease-out bg-gradient-to-b from-[#38bdf8] to-[#137fec] shadow-[0_0_20px_rgba(19,127,236,0.4)]"
          style={{ height: `${percentage}%` }}
        >
            {/* Surface Line / Meniscus */}
            <div className="absolute top-0 left-0 w-full h-4 -translate-y-1/2 bg-white/20 blur-sm rounded-[50%]"></div>
            
            {/* Bubbles Animation */}
            <div className="absolute bottom-10 left-10 w-2 h-2 rounded-full bg-white/20 blur-[1px] animate-pulse"></div>
            <div className="absolute bottom-24 right-12 w-3 h-3 rounded-full bg-white/10 blur-[1px] animate-bounce" style={{ animationDuration: '3s' }}></div>
            <div className="absolute bottom-32 left-20 w-1.5 h-1.5 rounded-full bg-white/30 animate-pulse" style={{ animationDuration: '2s' }}></div>
        </div>
      </div>

      {/* Percentage Indicator */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col items-center">
        <div className="w-[1px] h-12 bg-gradient-to-b from-transparent via-gray-600 to-transparent mb-4"></div>
        <span className="text-2xl font-bold text-gray-300 transform rotate-90 origin-center">{Math.round(percentage)}%</span>
        <div className="w-[1px] h-12 bg-gradient-to-b from-transparent via-gray-600 to-transparent mt-4"></div>
      </div>
    </div>
  );
};

export default WaterBottle;