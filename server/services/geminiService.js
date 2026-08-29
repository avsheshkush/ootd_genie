import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    selected_candidate_index: {
      type: Type.INTEGER,
      description: "The candidate_id of the best outfit",
    },
    styling_rationale: {
      type: Type.STRING,
      description: "An engaging 2-3 sentence styling rationale explaining why this outfit is perfect for the weather and occasion",
    }
  },
  required: ["selected_candidate_index", "styling_rationale"],
};

export const selectBestOutfit = async (candidates, weather, occasion, timeOfDay) => {
  const fallbackResponse = {
    selected_candidate_index: 0,
    styling_rationale: "A well-balanced outfit optimized for the current temperature and occasion."
  };

  try {
    const prompt = `
You are an expert AI fashion stylist. Choose the single most aesthetically cohesive candidate from the provided array. 
Return ONLY JSON with the chosen candidate index and an engaging 2-3 sentence styling rationale.

Weather: ${weather.temperature}°C, ${weather.description}
Occasion: ${occasion}
Time of Day: ${timeOfDay}

Candidates:
${JSON.stringify(candidates.map(c => ({
  candidate_id: c.candidate_id,
  score: c.score,
  items: c.items.map(i => `${i.primary_color || ''} ${i.pattern || ''} ${i.subtype || i.category} (${i.fit || ''} fit, ${i.formality || ''} formality)`)
})), null, 2)}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
      },
    });

    const result = JSON.parse(response.text);
    
    // Strict Index Validation & Fallback
    if (
      typeof result.selected_candidate_index !== 'number' || 
      result.selected_candidate_index < 0 || 
      result.selected_candidate_index >= candidates.length
    ) {
      console.warn('Gemini returned an out-of-bounds index, falling back to 0.');
      return fallbackResponse;
    }
    
    return result;
  } catch (error) {
    console.error('Gemini Outfit Selection Error:', error.message);
    return fallbackResponse;
  }
};
