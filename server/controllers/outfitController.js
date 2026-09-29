import { supabaseAdmin } from '../config/supabase.js';
import { GenerateOutfitSchema } from '../schemas/outfitSchema.js';
import { getWeatherData } from '../services/weatherService.js';
import { generateCandidates } from '../services/outfitService.js';
import { selectBestOutfits, generateOutfitsDirectlyWithAI } from '../services/geminiService.js';

export const generateOutfit = async (req, res) => {
  try {
    // 1. Validate body
    const input = GenerateOutfitSchema.parse(req.body);
    
    // 2. Fetch Weather
    let weather = await getWeatherData(input.latitude, input.longitude);
    
    if (input.city && (!weather.city || weather.city === 'Local Area')) {
      weather.city = input.city;
    }

    // Override if manual climate is provided
    if (input.manual_climate) {
      weather.classification = input.manual_climate;
      // Provide a reasonable fake temperature for the UI and AI
      const tempMap = { hot: 30, warm: 25, mild: 20, cold: 10, very_cold: 0 };
      weather.temperature = tempMap[input.manual_climate];
      weather.description = `Manual override (${input.manual_climate})`;
      if (input.city) {
        weather.city = input.city;
      }
    }
    
    // 3. Fetch Inventory
    const { data: inventory, error: dbError } = await supabaseAdmin
      .from('clothes')
      .select('*')
      .eq('user_id', req.user.id);
      
    if (dbError) throw dbError;
    
    // 4. Generate & Score Candidates
    /*
    let topCandidates;
    try {
      topCandidates = generateCandidates(
        inventory, 
        weather, 
        input.occasion, 
        input.exclude_item_ids, 
        input.exclude_combinations
      );
    } catch (err) {
      if (err.code === 'INSUFFICIENT_WARDROBE') {
        return res.status(422).json({ error: 'Insufficient wardrobe items. Upload at least a top and bottom, or a dress.' });
      }
      throw err;
    }
    
    if (topCandidates.length === 0) {
      return res.status(422).json({ error: 'No valid combinations found matching criteria.' });
    }
    
    // 5. Gemini Selection
    const geminiSelection = await selectBestOutfits(topCandidates, weather, input.occasion, input.time_of_day);
    */

    // NEW 4 & 5: Direct AI Generation (Temporary Replacement)
    const geminiOutfits = await generateOutfitsDirectlyWithAI(
      inventory, 
      weather, 
      input.occasion, 
      input.time_of_day, 
      input.exclude_item_ids
    );
    
    if (!geminiOutfits || geminiOutfits.length === 0) {
      return res.status(422).json({ error: 'AI could not generate any combinations from your inventory.' });
    }

    // 6. Verification and Signed URLs
    // We map over each generated outfit up to a maximum of 3
    const finalOutfits = await Promise.all(geminiOutfits.slice(0, 3).map(async (outfit) => {
      // Map AI returned item_ids back to the actual inventory items
      const outfitItems = outfit.item_ids
        .map(id => inventory.find(i => i.id === id))
        .filter(Boolean); // Filter out any undefined if AI hallucinates an ID
      
      const itemsWithUrls = await Promise.all(outfitItems.map(async (item) => {
        const { data: urlData, error: urlError } = await supabaseAdmin.storage
          .from('private-wardrobe')
          .createSignedUrl(item.storage_path, 3600);
  
        return {
          ...item,
          image_url: urlError ? null : urlData.signedUrl
        };
      }));

      // A mock outfit ID just so the frontend can key it uniquely before saving
      const tempId = Math.random().toString(36).substr(2, 9);

      return {
        id: tempId,
        items: itemsWithUrls,
        styling_rationale: outfit.styling_rationale,
        score: 100, // Mock score since we aren't using the algorithm
        weather_context: weather,
        occasion: input.occasion
      };
    }));
    
    // Return structured JSON
    res.status(200).json({
      success: true,
      outfits: finalOutfits
    });

  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    if (error.isAiUnavailable || error.status === 503) {
      return res.status(503).json({ error: error.message || 'Outfit generation is temporarily unavailable. Please try again in a moment.' });
    }
    console.error('Outfit Generation Error:', error);
    res.status(500).json({ error: 'Failed to generate outfit.' });
  }
};

export const saveOutfit = async (req, res) => {
  const { item_ids, occasion, time_of_day, styling_rationale, temperature, weather_category } = req.body;
  
  if (!item_ids || !Array.isArray(item_ids) || item_ids.length === 0) {
    return res.status(400).json({ error: 'item_ids must be a non-empty array' });
  }

  try {
    // Strict Ownership Validation
    const { data: clothes, error: clothesError } = await supabaseAdmin
      .from('clothes')
      .select('id')
      .in('id', item_ids)
      .eq('user_id', req.user.id);
      
    if (clothesError) throw clothesError;
    
    if (clothes.length !== item_ids.length) {
      return res.status(403).json({ error: 'Cannot save items belonging to another user or non-existent items' });
    }

    // Insert Parent Record
    const { data: outfit, error: outfitError } = await supabaseAdmin
      .from('outfits')
      .insert({
        user_id: req.user.id,
        occasion,
        styling_rationale,
        time_of_day,
        temperature,
        weather_category,
        is_favorite: false
      })
      .select('id')
      .single();

    if (outfitError) throw outfitError;

    // Insert Junction Records
    const junctionData = item_ids.map(id => ({
      outfit_id: outfit.id,
      clothing_item_id: id
    }));

    const { error: junctionError } = await supabaseAdmin
      .from('outfit_items')
      .insert(junctionData);

    // Cleanup Rollback
    if (junctionError) {
      await supabaseAdmin.from('outfits').delete().eq('id', outfit.id);
      throw junctionError;
    }

    res.status(201).json({ success: true, outfit_id: outfit.id });
  } catch (error) {
    console.error('Save Outfit Error:', error);
    res.status(500).json({ error: 'Failed to save outfit' });
  }
};

export const getSavedOutfits = async (req, res) => {
  try {
    const { data: outfits, error } = await supabaseAdmin
      .from('outfits')
      .select(`
        *,
        outfit_items (
          clothing_item_id,
          clothes (*)
        )
      `)
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Generate Signed URLs for nested items
    const outfitsWithUrls = await Promise.all(outfits.map(async (outfit) => {
      const items = await Promise.all(outfit.outfit_items.map(async (oi) => {
        const item = oi.clothes;
        const { data: urlData, error: urlError } = await supabaseAdmin.storage
          .from('private-wardrobe')
          .createSignedUrl(item.storage_path, 3600);
          
        return {
          ...item,
          image_url: urlError ? null : urlData.signedUrl
        };
      }));
      
      return {
        ...outfit,
        items
      };
    }));

    res.status(200).json({ success: true, outfits: outfitsWithUrls });
  } catch (error) {
    console.error('Get Outfits Error:', error);
    res.status(500).json({ error: 'Failed to fetch saved outfits' });
  }
};

export const toggleFavoriteOutfit = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_favorite } = req.body;
    
    const { error } = await supabaseAdmin
      .from('outfits')
      .update({ is_favorite })
      .eq('id', id)
      .eq('user_id', req.user.id);
      
    if (error) throw error;
    
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Favorite Toggle Error:', error);
    res.status(500).json({ error: 'Failed to toggle favorite status' });
  }
};

export const deleteOutfit = async (req, res) => {
  try {
    const { id } = req.params;
    
    const { error } = await supabaseAdmin
      .from('outfits')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);
      
    if (error) throw error;
    
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Delete Outfit Error:', error);
    res.status(500).json({ error: 'Failed to delete outfit' });
  }
};
