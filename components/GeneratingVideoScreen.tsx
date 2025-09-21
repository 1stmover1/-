import React from 'react';

const GeneratingVideoScreen: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-slate-800 text-center p-8 justify-center text-slate-300">
      <div className="flex flex-col items-center justify-center">
        <div className="relative w-40 h-40">
          <div className="absolute inset-0 border-4 border-slate-700 rounded-full"></div>
          <div className="absolute inset-0 border-t-4 border-green-400 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
             <span className="text-4xl animate-pulse">🎬</span>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-100 mt-8">동영상 생성 중...</h2>
        <p className="text-slate-400 mt-2 max-w-xs mx-auto">
          이 작업은 몇 분 정도 소요될 수 있습니다. 잠시만 기다려주세요.
        </p>
      </div>
    </div>
  );
};

export default GeneratingVideoScreen;