import { GoogleGenAI, Type } from "@google/genai";
import { HomeworkAnalysisResult } from "../types";

// Helper to convert File to Base64
const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      // remove data:image/jpeg;base64, prefix
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.readAsDataURL(file);
  });

  return {
    inlineData: {
      data: await base64EncodedDataPromise,
      mimeType: file.type,
    },
  };
};

export const analyzeHomeworkImage = async (file: File): Promise<HomeworkAnalysisResult> => {
  // Use process.env.API_KEY to keep the key hidden from source code.
  // The user must configure this in their deployment environment (e.g., Vercel/Netlify Environment Variables).
  if (!process.env.API_KEY) {
    throw new Error("未检测到 API Key。请在部署平台的“环境变量 (Environment Variables)”中配置 API_KEY。");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const imagePart = await fileToGenerativePart(file);

  const systemPrompt = `
    You are a senior primary school mathematics teacher (20 years experience), expert in cognitive psychology.
    Analyze the uploaded math worksheet image.
    
    Tasks:
    1. Identify any INCORRECT calculation problems or math errors.
    2. For each error, determine its bounding box [ymin, xmin, ymax, xmax] on a scale of 0 to 1000.
    3. Analyze the error patterns and teaching strategy.
    
    IMPORTANT: All text content in the JSON response MUST be in Simplified Chinese (简体中文).
    
    Output STRICTLY as JSON matching the schema.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      role: 'user',
      parts: [
        imagePart,
        { text: "Find the wrong answers, circle them, and analyze the homework in Chinese." }
      ]
    },
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          incorrectProblems: {
            type: Type.ARRAY,
            description: "List of incorrect problems found in the image with their coordinates.",
            items: {
              type: Type.OBJECT,
              properties: {
                box_2d: {
                  type: Type.ARRAY,
                  items: { type: Type.NUMBER },
                  description: "Bounding box coordinates [ymin, xmin, ymax, xmax] on 0-1000 scale."
                },
                reason: { type: Type.STRING, description: "Why this answer is wrong (in Chinese)." }
              }
            }
          },
          diagnosis: {
            type: Type.OBJECT,
            properties: {
              corePainPoint: { type: Type.STRING, description: "A one-sentence summary of the main issue (in Chinese)." },
              errorPatterns: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "List of common error types found (in Chinese)."
              }
            }
          },
          deepAnalysis: {
            type: Type.OBJECT,
            properties: {
              problemDescription: { type: Type.STRING, description: "Brief description of the math problem (in Chinese)." },
              studentLogic: { type: Type.STRING, description: "Speculation on the student's incorrect thought process (in Chinese)." },
              correctionLogic: { type: Type.STRING, description: "The correct logical path to solve it (in Chinese)." }
            }
          },
          actionPlan: {
            type: Type.OBJECT,
            properties: {
              teachingScript: { type: Type.STRING, description: "Colloquial/Spoken advice to explain to the student (in Chinese)." },
              recommendedTools: { type: Type.STRING, description: "Specific physical tools or props to use for explanation (in Chinese)." }
            }
          }
        }
      }
    }
  });

  if (!response.text) {
    throw new Error("AI 未返回任何内容，请重试。");
  }

  try {
    return JSON.parse(response.text) as HomeworkAnalysisResult;
  } catch (e) {
    console.error("Failed to parse JSON", response.text);
    throw new Error("AI 返回的数据格式有误，请重试。");
  }
};