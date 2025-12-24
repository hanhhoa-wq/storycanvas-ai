import { GoogleGenAI, Type } from "@google/genai";
import { FontStyle } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const optimizeStoryHook = async (currentHook: string, currentCaption: string): Promise<string> => {
  if (!currentHook && !currentCaption) return "";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Bạn là chuyên gia marketing Facebook chuyên về mảng truyện sáng tác.
      Hãy viết lại "Câu Hook" (Câu dẫn) sau đây bằng Tiếng Việt sao cho hấp dẫn, đánh vào cảm xúc, gây tò mò và kích thích người đọc nhấn xem tiếp.
      Giữ độ dài dưới 15 từ.
      
      Ngữ cảnh (Nội dung trích đoạn): ${currentCaption}
      Câu Hook hiện tại: ${currentHook}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            optimizedHook: { type: Type.STRING }
          }
        }
      }
    });
    
    const json = JSON.parse(response.text || '{}');
    return json.optimizedHook || currentHook;
  } catch (error) {
    console.error("Error optimizing hook:", error);
    throw error;
  }
};

export const suggestImagePrompt = async (hook: string, caption: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Read the following story hook and caption (in Vietnamese). 
      Imagine a cinematic, high-quality, atmospheric background image that perfectly matches the mood and subject of this story.
      The image should be suitable for a text overlay (not too cluttered).
      
      Hook: "${hook}"
      Caption: "${caption}"
      
      Output ONLY a concise English visual description (prompt) for an image generator. Max 40 words.
      Do not include "Generate an image of..." just describe the scene.`,
    });
    return response.text || "mysterious dark cinematic background";
  } catch (error) {
    console.error("Error suggesting prompt:", error);
    return "mysterious dark cinematic background";
  }
};

export const suggestFontStyle = async (hook: string, caption: string): Promise<FontStyle> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze the mood of this story hook and caption.
      Hook: "${hook}"
      Caption: "${caption}"
      
      Select the most appropriate font style from these 3 options:
      1. 'font-sans' (Modern) - for contemporary, romance, sad, or neutral stories.
      2. 'font-serif' (Classic) - for horror, historical, serious, literary, or mysterious stories.
      3. 'font-display' (Impact/Bold) - for action, shocking news, intense drama, or loud statements.
      
      Return JSON.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fontStyle: { type: Type.STRING, enum: ['font-sans', 'font-serif', 'font-display'] }
          }
        }
      }
    });
    const json = JSON.parse(response.text || '{}');
    return json.fontStyle as FontStyle || FontStyle.MODERN;
  } catch (error) {
    console.error("Error suggesting font:", error);
    return FontStyle.MODERN;
  }
};

export const generateStoryImage = async (prompt: string, stylePrompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Create a background image.
            Subject: ${prompt}
            Style: ${stylePrompt}
            No text in the image.`,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned from API");
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};

// Mode: Manual Prompt + Multiple Reference Faces
export const generateStoryImageWithFaces = async (prompt: string, faceImages: string[], stylePrompt: string): Promise<string> => {
    try {
      const parts = [];
  
      parts.push({
        text: `Generate an image based on this description: "${prompt}".
        
        CRITICAL IDENTITY INSTRUCTION:
        I have provided ${faceImages.length} reference image(s) containing faces.
        You MUST PRESERVE THE IDENTITY of these faces.
        
        Facial Features Priority:
        1. EYES: Keep the exact shape, color, and distance between eyes.
        2. NOSE: Keep the exact nose bridge structure and tip shape.
        3. MOUTH: Keep the exact lip shape and mouth width.
        
        - If the scene has 1 character, use the first reference face.
        - If the scene has multiple characters, distribute the reference faces among them.
        
        Style: ${stylePrompt}.
        Ensure the lighting on the face matches the scene.`
      });
  
      for (const base64Str of faceImages) {
        const base64Data = base64Str.split(',')[1];
        const mimeType = base64Str.match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)?.[0] || 'image/jpeg';
        
        parts.push({
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        });
      }
  
      // Reverted to gemini-2.5-flash-image to avoid 403 errors with gemini-3-pro-image-preview
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: parts }
      });
  
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      throw new Error("No image data returned from API");
    } catch (error) {
      console.error("Error generating image with faces:", error);
      throw error;
    }
  };

export const restyleImage = async (imageSrc: string, prompt: string, stylePrompt: string): Promise<string> => {
    try {
        const base64Data = imageSrc.split(',')[1];
        const mimeType = imageSrc.match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)?.[0] || 'image/jpeg';

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            mimeType: mimeType,
                            data: base64Data
                        }
                    },
                    {
                        text: `Transform this image into the following style: ${stylePrompt}.
                        Context/Subject: ${prompt || "Keep the current subject and composition."}
                        Maintain the original composition but apply the artistic style strongly.`
                    }
                ]
            }
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return `data:image/png;base64,${part.inlineData.data}`;
            }
        }
        throw new Error("No image data returned from API");
    } catch (error) {
        console.error("Error restyling image:", error);
        throw error;
    }
};

// Mode 1: Keep Body, Change Background
export const generateImageKeepBody = async (imageSrc: string, hook: string, caption: string): Promise<string> => {
  try {
    const scenePrompt = await suggestImagePrompt(hook, caption);
    const base64Data = imageSrc.split(',')[1];
    const mimeType = imageSrc.match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)?.[0] || 'image/jpeg';

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          {
            text: `Edit this image.
            Action: Segment the person in the foreground and composite them onto a NEW background.
            1. KEEP the person (body, clothes, pose) exactly as they are. Do not change the person.
            2. REMOVE the original background completely.
            3. CREATE a new background based on this description: ${scenePrompt}.
            Style: Photorealistic, Cinematic composition.`
          }
        ]
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned from API");
  } catch (error) {
    console.error("Error generating keep body:", error);
    throw error;
  }
};

// Mode 2: Face Swap / Identity Persistence
export const generateImageFaceSwap = async (imageSrc: string, hook: string, caption: string): Promise<string> => {
  try {
    const scenePrompt = await suggestImagePrompt(hook, caption);
    const base64Data = imageSrc.split(',')[1];
    const mimeType = imageSrc.match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)?.[0] || 'image/jpeg';

    // Reverted to gemini-2.5-flash-image to avoid 403 errors
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          {
            text: `Generate a NEW image of a character based on this input face.
            
            STRICT IDENTITY REQUIREMENT:
            - The generated character MUST look exactly like the person in the input image.
            - Focus intently on the EYES, NOSE, and MOUTH.
            
            CONTEXT:
            - Clothing/Pose/Environment: ${scenePrompt}.
            - Ignore original clothes/background.
            
            Style: High-quality photorealistic digital art, Cinematic.`
          }
        ]
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned from API");
  } catch (error) {
    console.error("Error generating face swap:", error);
    throw error;
  }
};

export const generateChibiFromFace = async (imageSrc: string, hook: string, caption: string): Promise<string> => {
  try {
    const scenePrompt = await suggestImagePrompt(hook, caption);
    
    const base64Data = imageSrc.split(',')[1];
    const mimeType = imageSrc.match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)?.[0] || 'image/jpeg';

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          {
            text: `Transform the person in this image into a cute Chibi / Anime character style.
            - Keep the key features (hair color, gender, clothing color) recognizable but stylized.
            - Style: Chibi, Anime, Digital Art, 3D Render, Cute, Expressive, Big Head Small Body.
            - Background: ${scenePrompt}.
            - Ensure the character blends well with the background.`
          }
        ]
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned from API");
  } catch (error) {
    console.error("Error generating chibi:", error);
    throw error;
  }
};