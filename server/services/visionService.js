import { Type } from '@google/genai';
import { executeWithFallback } from './aiManager.js';
import dotenv from 'dotenv';
dotenv.config();
const responseSchema = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      description: "One of: top, bottom, dress, outerwear, shoes, accessories, unknown",
    },
    subtype: {
      type: Type.STRING,
      description: "Specific type like 't-shirt', 'jeans', 'sneakers'",
    },
    primary_color: {
      type: Type.STRING,
      description: "Main color of the item",
    },
    pattern: {
      type: Type.STRING,
      description: "One of: solid, striped, plaid, floral, graphic, polka dot, animal print, abstract, unknown",
    },
    fit: {
      type: Type.STRING,
      description: "One of: tight, regular, loose, oversized, unknown",
    },
    length: {
      type: Type.STRING,
      description: "One of: cropped, short, regular, long, maxi, midi, unknown",
    },
    formality: {
      type: Type.STRING,
      description: "One of: casual, smart-casual, business, formal, activewear, lounge, unknown",
    },
  },
  required: ["category"],
};

export const extractClothingAttributes = async (fileBuffer, mimeType) => {
  try {
    const response = await executeWithFallback(async (aiClient) => {
      return await aiClient.models.generateContent({
        model: process.env.GEMINI_VISION_MODEL || 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  data: fileBuffer.toString('base64'),
                  mimeType,
                },
              },
              {
                text: "Analyze only the visible clothing item. Return strict JSON. Do not invent unseen properties. Use 'unknown' if confidence is low. You MUST fill out EACH field in the JSON schema independently (category, subtype, primary_color, pattern, fit, length, formality). Do not combine them. Respond strictly in English.",
              },
            ],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: responseSchema,
        },
      });
    });

    let jsonString = response.text;
    
    // Strip markdown formatting if the model wraps the JSON
    jsonString = jsonString.replace(/^```(json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    
    return JSON.parse(jsonString);
  } catch (error) {
    console.error('Vision AI Error:', error);
    throw new Error('Failed to extract clothing attributes from image.');
  }
};
