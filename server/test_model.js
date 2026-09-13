import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function test() {
  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_VISION_MODEL || 'gemini-3.6-flash',
      contents: "Return a strict JSON object with a single key 'status' set to 'ok'.",
      config: {
        responseMimeType: 'application/json',
      }
    });
    console.log("Raw output:", response.text);
  } catch (err) {
    console.error("Error:", err);
  }
}

test();
