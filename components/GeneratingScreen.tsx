import React from 'react';

const GeneratingScreen: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-slate-800 text-center p-8 justify-between text-slate-300">
      <div className="flex-grow flex flex-col items-center justify-center">
        <div className="relative w-40 h-40">
          <div className="absolute inset-0 border-4 border-slate-700 rounded-full"></div>
          <div className="absolute inset-0 border-t-4 border-sky-400 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
             <span className="text-4xl animate-pulse">✨</span>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-100 mt-8">AI 셀카 생성 중...</h2>
        <p className="text-slate-400 mt-2">예상 대기 시간: 약 30초</p>
      </div>
      <p className="text-xs text-slate-500">
        업로드된 사진은 생성 후 24시간 내 자동 삭제됩니다.
      </p>
    </div>
  );
};

export default GeneratingScreen;