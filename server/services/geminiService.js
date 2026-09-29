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

    const response = await executeWithFallback(async (aiClient, model) => {
      return await aiClient.models.generateContent({
        model: model,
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
    }, { modelType: 'stylist' });

    let jsonText = response.text || '';
    // Strip markdown formatting if the model wraps the JSON
    jsonText = jsonText.replace(/^```(json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    const result = JSON.parse(jsonText);
    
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

const directGenerationSchema = {
  type: Type.OBJECT,
  properties: {
    outfits: {
      type: Type.ARRAY,
      description: "An array of 3 distinct, fully constructed outfits.",
      items: {
        type: Type.OBJECT,
        properties: {
          item_ids: {
            type: Type.ARRAY,
            description: "An array of the string IDs of the clothing items chosen for this outfit",
            items: {
              type: Type.STRING
            }
          },
          styling_rationale: {
            type: Type.STRING,
            description: "An engaging 2-3 sentence styling rationale explaining why this outfit is perfect for the weather and occasion"
          }
        },
        required: ["item_ids", "styling_rationale"]
      }
    }
  },
  required: ["outfits"],
};

export const generateOutfitsDirectlyWithAI = async (inventory, weather, occasion, timeOfDay, excludeItemIds = []) => {
  try {
    // Filter out excluded items just in case
    const availableItems = inventory.filter(item => !excludeItemIds.includes(item.id));

    const prompt = `
You are an expert AI fashion stylist. You are given a user's entire available clothing inventory.
Your task is to construct 3 distinct, fully complete outfits from scratch using ONLY the items provided below.

**CRITICAL RULES:**
1. **Valid Outfit:** An outfit MUST consist of either:
   - A Top AND a Bottom (e.g., shirt + pants)
   - OR a Dress/One-piece.
2. **Accessories:** If available in the inventory, you SHOULD add appropriate accessories (like shoes, bags, jewelry, outerwear) to complete the look.
3. **Appropriateness:** The outfit MUST be highly appropriate for the given Occasion. For example, if the occasion is "Work" or "Business", the outfit MUST be professional and work-appropriate. Ensure formality matches the occasion.
4. **Weather:** The outfit MUST be suitable for the given weather.

Location: ${weather.city || 'Current location'}
Weather: ${weather.temperature}°C, ${weather.description}
Occasion: ${occasion}
Time of Day: ${timeOfDay}

**Available Inventory:**
${JSON.stringify(availableItems.map(i => ({
  id: i.id,
  category: i.category,
  subtype: i.subtype || '',
  color: i.primary_color || '',
  pattern: i.pattern || '',
  fit: i.fit || '',
  formality: i.formality || ''
})), null, 2)}

Return ONLY JSON containing the 3 constructed outfits. For each outfit, provide an array of the exact item \`id\` strings you selected, and an engaging 2-3 sentence styling rationale.
`;

    const response = await executeWithFallback(async (aiClient, model) => {
      return await aiClient.models.generateContent({
        model: model,
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: directGenerationSchema,
          temperature: 0.7
        },
      });
    }, { modelType: 'stylist' });

    let jsonText = response.text || '';
    // Strip markdown formatting if the model wraps the JSON
    jsonText = jsonText.replace(/^```(json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    const result = JSON.parse(jsonText);
    
    if (!result.outfits || !Array.isArray(result.outfits) || result.outfits.length === 0) {
      console.warn('Gemini returned an invalid outfits array.');
      return [];
    }

    return result.outfits;
  } catch (error) {
    console.error('Gemini Direct Outfit Generation Error:', error.message);
    if (error.isAiUnavailable) {
      throw error;
    }
    return [];
  }
};
