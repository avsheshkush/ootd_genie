import { Type } from '@google/genai';
import { executeWithFallback } from './aiManager.js';
import dotenv from 'dotenv';
dotenv.config();
const responseSchema = {
  type: Type.OBJECT,
  properties: {
    selections: {
      type: Type.ARRAY,
      description: "An array of the top 3 most aesthetically cohesive candidates.",
      items: {
        type: Type.OBJECT,
        properties: {
          selected_candidate_index: {
            type: Type.INTEGER,
            description: "The candidate_index of the chosen outfit from the provided array",
          },
          styling_rationale: {
            type: Type.STRING,
            description: "An engaging 2-3 sentence styling rationale explaining why this outfit is perfect for the weather and occasion",
          }
        },
        required: ["selected_candidate_index", "styling_rationale"]
      }
    }
  },
  required: ["selections"],
};

export const selectBestOutfits = async (candidates, weather, occasion, timeOfDay) => {
  const fallbackResponse = {
    selections: [
      {
        selected_candidate_index: 0,
        styling_rationale: "A well-balanced outfit optimized for the current temperature and occasion."
      }
    ]
  };

  try {
    const prompt = `
You are an expert AI fashion stylist. Choose the top 3 most aesthetically cohesive candidates from the provided array.
If there are fewer than 3 candidates, just choose all of them in order of best aesthetic cohesion.
Return ONLY JSON with the chosen candidate indices and an engaging 2-3 sentence styling rationale for each.

Location: ${weather.city || 'Current location'}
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

    const response = await executeWithFallback(async (aiClient) => {
      return await aiClient.models.generateContent({
        model: process.env.GEMINI_STYLIST_MODEL || 'gemini-2.5-flash',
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
    });

    const result = JSON.parse(response.text);
    
    // Strict Index Validation & Fallback
    if (!result.selections || !Array.isArray(result.selections) || result.selections.length === 0) {
      console.warn('Gemini returned an invalid selections array, falling back.');
      return fallbackResponse;
    }

    // Ensure all indices are within bounds
    result.selections = result.selections.filter(sel => 
      typeof sel.selected_candidate_index === 'number' &&
      sel.selected_candidate_index >= 0 &&
      sel.selected_candidate_index < candidates.length
    );

    if (result.selections.length === 0) {
       return fallbackResponse;
    }
    
    return result;
  } catch (error) {
    console.error('Gemini Outfit Selection Error:', error.message);
    return fallbackResponse;
  }
};
