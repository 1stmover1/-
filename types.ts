export enum Screen {
  SPLASH,
  UPLOAD,
  GENERATING,
  RESULTS,
  GENERATING_VIDEO,
  VIDEO_RESULT,
}

export interface GeneratedImage {
  id: string;
  src: string;
  prompt: string;
}