import React, { useRef, useEffect, useState, useCallback } from 'react';

interface CameraModalProps {
  onCapture: (file: File) => void;
  onClose: () => void;
}

const CameraModal: React.FC<CameraModalProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mediaStream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Camera API not supported in this browser');
        }
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError("카메라에 접근할 수 없습니다. 브라우저 설정을 확인해주세요.");
      }
    };

    startCamera();

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !stream) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;
    
    const videoWidth = video.videoWidth;
    const videoHeight = video.videoHeight;

    canvas.width = videoWidth;
    canvas.height = videoHeight;
    context.drawImage(video, 0, 0, videoWidth, videoHeight);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `capture-${Date.now()}.png`, { type: 'image/png' });
        onCapture(file);
      }
    }, 'image/png');
  }, [stream, onCapture]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden w-full max-w-lg m-4 flex flex-col shadow-2xl">
        <div className="relative bg-black">
          {error ? (
            <div className="aspect-video flex items-center justify-center text-red-400 text-center p-4 bg-slate-900">
              <p>{error}</p>
            </div>
          ) : (
            <video ref={videoRef} autoPlay playsInline className="w-full h-auto" />
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>
        <div className="p-4 flex flex-col gap-3 bg-slate-800/50 border-t border-slate-700">
          <button
            onClick={handleCapture}
            disabled={!stream || !!error}
            className="w-full bg-sky-500 text-white font-bold py-3 px-4 rounded-xl text-lg hover:bg-sky-400 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed"
          >
            사진 찍기
          </button>
          <button
            onClick={onClose}
            className="w-full bg-slate-700 text-slate-200 font-bold py-3 px-4 rounded-xl text-lg hover:bg-slate-600 transition-colors"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
};

export default CameraModal;