import React, { useState, useRef, ChangeEvent, DragEvent } from 'react';
import { PersonIcon } from './icons/PersonIcon';
import { CameraIcon } from './icons/CameraIcon';
import CameraModal from './CameraModal';


interface UploadScreenProps {
  imageA: File | null;
  imageB: File | null;
  setImageA: (file: File) => void;
  setImageB: (file: File) => void;
  onGenerate: () => void;
  error: string | null;
}

interface ImageUploadBoxProps {
  imageFile: File | null;
  onImageSelect: (file: File) => void;
  badge: string;
  label: string;
  id: string;
  onTakePhoto?: () => void;
}

const ImageUploadBox: React.FC<ImageUploadBoxProps> = ({ imageFile, onImageSelect, badge, label, id, onTakePhoto }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageUrl = imageFile ? URL.createObjectURL(imageFile) : null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageSelect(e.target.files[0]);
    }
    // Reset the input value to allow uploading the same file again
    e.target.value = '';
  };

  const handleBoxClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!imageUrl) setIsDragging(true);
  };
  
  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (!imageUrl && e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageSelect(e.dataTransfer.files[0]);
    }
  };

  const handleReselect = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    fileInputRef.current?.click();
  };


  return (
    <div className="w-1/2 px-2">
      <div 
        className={`relative group aspect-[16/9] bg-slate-700/50 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-2 transition-all duration-200 ${
            isDragging 
            ? 'border-sky-500 bg-sky-500/10 scale-105 shadow-lg' 
            : 'border-slate-600 hover:border-sky-500'
        } ${!imageUrl ? 'cursor-pointer' : ''}`}
        onClick={!imageUrl ? handleBoxClick : undefined}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="absolute top-2 left-2 bg-sky-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10">{badge}</div>
        <input
          type="file"
          id={id}
          ref={fileInputRef}
          className="hidden"
          accept="image/png, image/jpeg, image/webp"
          onChange={handleFileChange}
        />
        {imageUrl ? (
          <>
            <img src={imageUrl} alt="Uploaded preview" className="absolute inset-0 w-full h-full object-cover rounded-lg" />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                <button 
                    onClick={handleReselect} 
                    className="bg-white/90 text-slate-800 font-bold py-2 px-4 rounded-lg text-sm"
                >
                    다시 선택
                </button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <div className="w-12 h-12 bg-slate-600 rounded-full flex items-center justify-center mb-2 mx-auto">
              <PersonIcon className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-200">{label}</p>
            <p className="text-xs text-slate-400">클릭 또는 드래그</p>
            {onTakePhoto && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTakePhoto();
                }}
                className="mt-2 inline-flex items-center gap-2 text-xs bg-slate-600 text-slate-200 font-semibold py-1.5 px-3 rounded-full hover:bg-slate-500 transition-colors"
              >
                <CameraIcon className="w-4 h-4" />
                사진 찍기
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};


const UploadScreen: React.FC<UploadScreenProps> = ({ imageA, imageB, setImageA, setImageB, onGenerate, error }) => {
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const isReady = imageA && imageB;

  const handleCapture = (file: File) => {
    setImageA(file);
    setIsCameraOpen(false);
  };


  return (
    <>
      <div className="flex flex-col h-full bg-slate-800 text-slate-200">
        <header className="p-6 border-b border-slate-700">
          <h1 className="text-2xl font-bold text-slate-100">함께 AI 셀카 만들기</h1>
          <p className="text-slate-400 mt-1">두 장의 사진으로 특별한 순간을 만들어보세요.</p>
        </header>
        
        <main className="flex-grow p-6 overflow-y-auto">
          
          <p className="text-center text-slate-400 mb-6">우리동네마케터 입니당</p>

          <div className="flex -mx-2">
            <ImageUploadBox 
              imageFile={imageA} 
              onImageSelect={setImageA} 
              badge="1 / 2"
              label="내 사진 업로드"
              id="uploadA"
              onTakePhoto={() => setIsCameraOpen(true)}
            />
            <ImageUploadBox 
              imageFile={imageB} 
              onImageSelect={setImageB} 
              badge="2 / 2"
              label="상대 사진 업로드"
              id="uploadB"
            />
          </div>

          {error && (
            <div className="mt-6 text-center text-sm text-red-400 bg-red-500/10 p-3 rounded-lg border border-red-500/20">
              <strong>오류:</strong> {error}
            </div>
          )}

        </main>

        <footer className="p-6 border-t border-slate-700 bg-slate-800/50 backdrop-blur-sm">
          <button
            onClick={onGenerate}
            disabled={!isReady}
            className="w-full text-white font-bold py-4 px-4 rounded-xl text-lg transition-all duration-300 disabled:bg-slate-600 disabled:cursor-not-allowed disabled:text-slate-400 bg-sky-500 hover:bg-sky-400 shadow-lg shadow-sky-500/20 hover:shadow-xl hover:shadow-sky-500/30 disabled:shadow-none focus:outline-none focus:ring-4 focus:ring-sky-500/50"
          >
            AI 셀카 생성
          </button>
        </footer>
      </div>
      {isCameraOpen && (
        <CameraModal 
          onCapture={handleCapture}
          onClose={() => setIsCameraOpen(false)}
        />
      )}
    </>
  );
};

export default UploadScreen;