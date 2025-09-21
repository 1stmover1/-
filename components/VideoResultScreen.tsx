import React from 'react';
import { DownloadIcon } from './icons/DownloadIcon';
import { RefreshIcon } from './icons/RefreshIcon';

interface VideoResultScreenProps {
  videoUrl: string;
  onBack: () => void;
}

const VideoResultScreen: React.FC<VideoResultScreenProps> = ({ videoUrl, onBack }) => {

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = `ai-video-${Date.now()}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full bg-slate-800 text-slate-200">
      <header className="p-6 text-center border-b border-slate-700 shrink-0">
        <h1 className="text-2xl font-bold text-slate-100">🎬 동영상 생성 완료!</h1>
      </header>

      <main className="flex-grow p-4 flex items-center justify-center">
        <video 
          src={videoUrl} 
          controls 
          autoPlay 
          loop 
          className="w-full max-w-full max-h-full rounded-xl shadow-2xl shadow-black/30"
        >
          Your browser does not support the video tag.
        </video>
      </main>

      <footer className="p-6 border-t border-slate-700 bg-slate-800/50 backdrop-blur-sm shrink-0 space-y-3">
        <button
          onClick={handleDownload}
          className="w-full bg-sky-500 text-white font-bold py-3 px-4 rounded-xl text-base flex items-center justify-center gap-2 hover:bg-sky-400 transition-colors shadow-md shadow-sky-500/20"
        >
          <DownloadIcon className="w-5 h-5" />
          동영상 다운로드
        </button>
        <button
          onClick={onBack}
          className="w-full bg-slate-700 text-slate-100 font-bold py-3 px-4 rounded-xl text-base flex items-center justify-center gap-2 hover:bg-slate-600 transition-colors"
        >
          <RefreshIcon className="w-5 h-5" />
          이미지로 돌아가기
        </button>
      </footer>
    </div>
  );
};

export default VideoResultScreen;