import { GoogleGenAI, Modality } from "@google/genai";
import type { GeneratedImage } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const base64ToGenerativePart = (base64Data: string, mimeType: string) => {
    return {
      inlineData: {
        data: base64Data,
        mimeType: mimeType,
      },
    };
  };

const imagePrompts = [
    { id: 'running', prompt: 'A photorealistic, authentic selfie of two people running together outdoors in a park, with active, focused expressions. The photo must look like it was taken with a selfie stick held by the first person (from the first uploaded image), resulting in a natural, slightly wide-angle handheld perspective. The image should have a slight, natural motion blur, typical of a smartphone selfie, not a perfectly crisp studio photo. It must be a close-up shot focusing entirely on their faces and upper bodies. It is absolutely non-negotiable to seamlessly and photorealistically blend the facial features from the source images, preserving their exact core identity while adapting to the new scene\'s lighting and expression. The result must look like a real photograph, not a digital cutout or painting. Their faces must be large, prominent, and the unwavering main focus. Do not include any other people in the image.' },
    { id: 'beer', prompt: 'A photorealistic, authentic selfie of two people cheerfully raising beer glasses in a lively pub, with relaxed, happy expressions. The photo must look like it was taken with a selfie stick held by the first person (from the first uploaded image), resulting in a natural, slightly wide-angle handheld perspective. The image should have a slight, natural depth-of-field blur, typical of a smartphone selfie, not a perfectly crisp studio photo. It must be a close-up or medium shot focusing on them at their table. It is absolutely non-negotiable to seamlessly and photorealistically blend the facial features from the source images, preserving their exact core identity while adapting to the new scene\'s lighting and expression. The result must look like a real photograph, not a digital cutout or painting. Their faces must be large, prominent, and the unwavering main focus. Do not include any other people in the image.' },
    { id: 'food', prompt: 'A photorealistic, authentic selfie of two people at a restaurant table, about to enjoy a delicious meal, with excited and content expressions. The photo must look like it was taken with a selfie stick held by the first person (from the first uploaded image), resulting in a natural, slightly wide-angle handheld perspective. The image should have a slight, natural depth-of-field blur, typical of a smartphone selfie, not a perfectly crisp studio photo. It must be a close-up or medium shot focusing on them. It is absolutely non-negotiable to seamlessly and photorealistically blend the facial features from the source images, preserving their exact core identity while adapting to the new scene\'s lighting and expression. The result must look like a real photograph, not a digital cutout or painting. Their faces must be large, prominent, and the unwavering main focus. Do not include any other people in the image.' },
    { id: 'arcade', prompt: 'A photorealistic, authentic selfie of two people excitedly playing an arcade game, with focused and fun expressions, illuminated by the neon lights of the arcade. The photo must look like it was taken with a selfie stick held by the first person (from the first uploaded image), resulting in a natural, slightly wide-angle handheld perspective. The image should have a slight, natural lens flare and blur, typical of a smartphone selfie. It is absolutely non-negotiable to seamlessly and photorealistically blend the facial features from the source images, preserving their exact core identity while adapting to the new scene\'s lighting and expression. The result must look like a real photograph, not a digital cutout or painting. Their faces must be large, prominent, and the unwavering main focus. Do not include any other people in the image.' },
];

export const generateCompositeImages = async (imageA: File, imageB: File): Promise<GeneratedImage[]> => {
  const imagePartA = await fileToGenerativePart(imageA);
  const imagePartB = await fileToGenerativePart(imageB);

  const generationPromises = imagePrompts.map(async (p) => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: { parts: [imagePartA, imagePartB, { text: p.prompt }] },
        config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
      });

      const parts = response.candidates?.[0]?.content?.parts;
      if (parts && Array.isArray(parts)) {
        for (const part of parts) {
          if (part.inlineData) {
            const base64ImageBytes = part.inlineData.data;
            const imageUrl = `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
            return { id: p.id, src: imageUrl, prompt: p.prompt };
          }
        }
      }
      throw new Error(`No image generated for prompt: ${p.id}`);
    } catch (error) {
       console.error(`Error generating image for prompt ${p.id}:`, error);
       return { id: p.id, src: 'Error', prompt: 'Error generating image' };
    }
  });

  return Promise.all(generationPromises);
};

export const generateVideoFromImage = async (image: GeneratedImage): Promise<string> => {
  const match = image.src.match(/^data:(image\/.+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid image source format");
  }
  const mimeType = match[1];
  const base64Data = match[2];

  const imagePart = base64ToGenerativePart(base64Data, mimeType);
  const videoPrompt = `Based on the provided image, create a short, 5-second, high-definition video that brings the scene to life. The video should continue the action smoothly from the static image. The prompt for the original image was: '${image.prompt}'. Maintain the exact facial identity, expressions, and atmosphere of the image. The video should be dynamic and engaging.`;

  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-2.0-generate-001',
      prompt: videoPrompt,
      image: {
        imageBytes: base64Data,
        mimeType: mimeType,
      },
      config: { numberOfVideos: 1 }
    });

    console.log("Video generation started, operation:", operation);

    const PING_INTERVAL = 10000; // 10 seconds
    while (operation && !operation.done) {
      await new Promise(resolve => setTimeout(resolve, PING_INTERVAL));
      console.log("Polling video status...");
      operation = await ai.operations.getVideosOperation({ operation: operation });
      console.log("Current operation status:", operation);
    }
    
    if (operation?.response?.generatedVideos?.[0]?.video?.uri) {
        const downloadLink = operation.response.generatedVideos[0].video.uri;
        const response = await fetch(`${downloadLink}&key=${API_KEY}`);
        if(!response.ok) throw new Error(`Failed to fetch video: ${response.statusText}`);
        const blob = await response.blob();
        return URL.createObjectURL(blob);
    } else {
        console.error("Video generation finished but no video URI found:", operation);
        throw new Error("Video generation failed to produce a valid video file.");
    }
  } catch (error) {
    console.error("Error during video generation:", error);
    throw error;
  }
};