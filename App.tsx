import React, { useState, useCallback } from 'react';
import { Screen, GeneratedImage } from './types';
import SplashScreen from './components/SplashScreen';
import UploadScreen from './components/UploadScreen';
import GeneratingScreen from './components/GeneratingScreen';
import ResultsScreen from './components/ResultsScreen';
import GeneratingVideoScreen from './components/GeneratingVideoScreen';
import VideoResultScreen from './components/VideoResultScreen';
import { generateCompositeImages, generateVideoFromImage } from './services/geminiService';

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>(Screen.SPLASH);
  const [imageA, setImageA] = useState<File | null>(null);
  const [imageB, setImageB] = useState<File | null>(null);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleStart = () => {
    setScreen(Screen.UPLOAD);
  };

  const handleGenerateImages = useCallback(async () => {
    if (!imageA || !imageB) return;

    setScreen(Screen.GENERATING);
    setError(null);

    try {
      const results = await generateCompositeImages(imageA, imageB);
      if (results.some(r => r.src.includes('Error'))) {
        throw new Error('하나 이상의 이미지를 생성하는 데 실패했습니다. 다시 시도해주세요.');
      }
      setGeneratedImages(results);
      setScreen(Screen.RESULTS);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다. 다시 시도해주세요.');
      setScreen(Screen.UPLOAD); 
    }
  }, [imageA, imageB]);
  
  const handleGenerateVideo = useCallback(async (image: GeneratedImage) => {
    setScreen(Screen.GENERATING_VIDEO);
    setError(null);
    try {
      const resultUrl = await generateVideoFromImage(image);
      setVideoUrl(resultUrl);
      setScreen(Screen.VIDEO_RESULT);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : '동영상 생성 중 오류가 발생했습니다.');
      setScreen(Screen.RESULTS); // Go back to results screen on error
    }
  }, []);

  const handleRestart = () => {
    setImageA(null);
    setImageB(null);
    setGeneratedImages([]);
    setVideoUrl(null);
    setError(null);
    setScreen(Screen.UPLOAD);
  };

  const handleBackToResults = () => {
    setVideoUrl(null);
    setError(null);
    setScreen(Screen.RESULTS);
  }

  const renderScreen = () => {
    switch (screen) {
      case Screen.SPLASH:
        return <SplashScreen onStart={handleStart} />;
      case Screen.UPLOAD:
        return (
          <UploadScreen
            imageA={imageA}
            imageB={imageB}
            setImageA={setImageA}
            setImageB={setImageB}
            onGenerate={handleGenerateImages}
            error={error}
          />
        );
      case Screen.GENERATING:
        return <GeneratingScreen />;
      case Screen.RESULTS:
        return <ResultsScreen images={generatedImages} onRestart={handleRestart} onGenerateVideo={handleGenerateVideo} />;
      case Screen.GENERATING_VIDEO:
        return <GeneratingVideoScreen />;
      case Screen.VIDEO_RESULT:
        return videoUrl ? <VideoResultScreen videoUrl={videoUrl} onBack={handleBackToResults} /> : <GeneratingScreen />; // Fallback
      default:
        return <SplashScreen onStart={handleStart} />;
    }
  };

  return (
    <div className="bg-slate-900 min-h-screen flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-[420px] h-screen sm:h-[850px] sm:max-h-[90vh] bg-slate-800 shadow-2xl shadow-sky-500/10 rounded-3xl overflow-hidden flex flex-col border border-slate-700">
        {renderScreen()}
      </div>
    </div>
  );
};

export default App;