import React from 'react';
import { UsersIcon } from './icons/UsersIcon';

interface SplashScreenProps {
  onStart: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col h-full bg-slate-800 text-center p-8 justify-between">
      <div className="flex-grow flex flex-col items-center justify-center -mt-8">
        <div className="relative w-40 h-40 mb-6 flex items-center justify-center">
            <div className="absolute inset-0 bg-sky-500/10 rounded-full animate-pulse"></div>
            <div className="absolute inset-2 bg-slate-700 rounded-full"></div>
            <UsersIcon className="relative w-20 h-20 text-sky-400" />
        </div>
        <h1 className="text-3xl font-bold text-slate-100">AI 활용 스터디모임 - 세종</h1>
        <p className="mt-3 text-slate-400">Created by FIRSTMOVER</p>
      </div>
      <button
        onClick={onStart}
        className="w-full bg-sky-500 text-white font-bold py-4 px-4 rounded-xl text-lg hover:bg-sky-400 transition-all duration-300 shadow-lg shadow-sky-500/20 hover:shadow-xl hover:shadow-sky-500/30 focus:outline-none focus:ring-4 focus:ring-sky-500/50"
      >
        시작하기
      </button>
    </div>
  );
};

export default SplashScreen;