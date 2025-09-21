import React, { useState } from 'react';
import type { GeneratedImage } from '../types';
import { DownloadIcon } from './icons/DownloadIcon';
import { ShareIcon } from './icons/ShareIcon';
import { RefreshIcon } from './icons/RefreshIcon';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { VideoIcon } from './icons/VideoIcon';

interface ResultsScreenProps {
  images: GeneratedImage[];
  onRestart: () => void;
  onGenerateVideo: (image: GeneratedImage) => void;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({ images, onRestart, onGenerateVideo }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handlePrev = () => {
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? images.length - 1 : prevIndex - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex === images.length - 1 ? 0 : prevIndex + 1));
  };

  const handleDownloadAll = () => {
    images.forEach((image) => {
      const link = document.createElement('a');
      link.href = image.src;
      link.download = `ai-selfie-${image.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  };

  const handleShare = async () => {
    if (navigator.share && images.length > 0) {
      try {
        const currentImageSrc = images[currentIndex].src;
        const response = await fetch(currentImageSrc);
        const blob = await response.blob();
        const file = new File([blob], `ai-selfie-${images[currentIndex].id}.png`, { type: blob.type });

        await navigator.share({
          title: '내 AI 셀카를 확인해보세요!',
          text: 'AI로 만든 멋진 셀카!',
          files: [file],
        });
      } catch (error) {
        console.error('Error sharing:', error);
        alert('공유에 실패했습니다. 이미지를 다운로드하여 수동으로 공유할 수 있습니다.');
      }
    } else {
      alert('이 브라우저에서는 공유 기능이 지원되지 않거나 공유할 이미지가 없습니다.');
    }
  };
  
  const currentImage = images[currentIndex];

  return (
    <div className="flex flex-col h-full bg-slate-800 text-slate-200">
      <header className="p-6 text-center border-b border-slate-700 shrink-0">
        <h1 className="text-2xl font-bold text-slate-100">🎉 생성 완료! 당신의 AI 셀카!</h1>
      </header>

      <main className="flex-grow p-4 flex flex-col items-center justify-center relative overflow-hidden">
        {images.length > 0 && currentImage ? (
          <>
            <div className="w-full aspect-square relative">
                {images.map((image, index) => (
                    <div key={image.id} className={`absolute inset-0 transition-opacity duration-300 ${index === currentIndex ? 'opacity-100' : 'opacity-0'}`}>
                        <img 
                            src={image.src} 
                            alt={image.prompt} 
                            className="w-full h-full object-cover rounded-xl shadow-2xl shadow-black/30"
                        />
                    </div>
                ))}
            </div>

            <button onClick={handlePrev} className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 p-2 rounded-full hover:bg-black/60 transition-colors focus:outline-none focus:ring-2 focus:ring-white">
                <ChevronLeftIcon className="w-6 h-6 text-white" />
            </button>
            <button onClick={handleNext} className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 p-2 rounded-full hover:bg-black/60 transition-colors focus:outline-none focus:ring-2 focus:ring-white">
                <ChevronRightIcon className="w-6 h-6 text-white" />
            </button>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
                {images.map((_, index) => (
                    <div key={index} onClick={() => setCurrentIndex(index)} className={`w-2.5 h-2.5 rounded-full cursor-pointer transition-colors ${index === currentIndex ? 'bg-sky-400' : 'bg-slate-500 hover:bg-slate-400'}`}></div>
                ))}
            </div>
          </>
        ) : (
            <div className="w-full aspect-square bg-slate-700 rounded-xl animate-pulse"></div>
        )}
      </main>

       <div className="p-6 border-t border-slate-700 bg-slate-800/50 backdrop-blur-sm shrink-0">
        <button
            onClick={() => onGenerateVideo(currentImage)}
            className="w-full bg-green-500 text-white font-bold py-3 px-4 mb-3 rounded-xl text-base flex items-center justify-center gap-2 hover:bg-green-400 transition-colors shadow-lg shadow-green-500/20"
        >
            <VideoIcon className="w-5 h-5" />
            이어서 동영상으로 만들기
        </button>
        <div className="space-y-3">
          <button
            onClick={handleDownloadAll}
            className="w-full bg-sky-500 text-white font-bold py-3 px-4 rounded-xl text-base flex items-center justify-center gap-2 hover:bg-sky-400 transition-colors shadow-md shadow-sky-500/20"
          >
            <DownloadIcon className="w-5 h-5" />
            모두 다운로드
          </button>
          <div className="flex gap-3">
            <button
              onClick={handleShare}
              className="w-1/2 bg-slate-700 text-slate-100 font-bold py-3 px-4 rounded-xl text-base flex items-center justify-center gap-2 hover:bg-slate-600 transition-colors"
            >
              <ShareIcon className="w-5 h-5" />
              공유하기
            </button>
            <button
              onClick={onRestart}
              className="w-1/2 bg-slate-700 text-slate-100 font-bold py-3 px-4 rounded-xl text-base flex items-center justify-center gap-2 hover:bg-slate-600 transition-colors"
            >
              <RefreshIcon className="w-5 h-5" />
              다시 시작
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsScreen;