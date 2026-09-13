import { supabaseAdmin } from '../config/supabase.js';

export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Fetch all clothes for the user to compute aggregates
    const { data: clothes, error: clothesError } = await supabaseAdmin
      .from('clothes')
      .select('*')
      .eq('user_id', userId);

    if (clothesError) throw clothesError;

    const total_items = clothes.length;
    let worn_items = 0;
    
    // Compute aggregations
    const categoryCounts = {};
    const colorCounts = {};
    
    // For sorting most worn and never worn
    const wornList = [];
    const neverWornList = [];

    clothes.forEach(item => {
      // Worn items count
      if (item.wear_count > 0) {
        worn_items++;
        wornList.push(item);
      } else {
        neverWornList.push(item);
      }

      // Category distribution
      if (item.category) {
        categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
      }

      // Color distribution
      if (item.primary_color) {
        colorCounts[item.primary_color] = (colorCounts[item.primary_color] || 0) + 1;
      }
    });

    const wardrobe_utilization = total_items === 0 ? 0 : Math.round((worn_items / total_items) * 100);

    const category_distribution = Object.entries(categoryCounts).map(([category, count]) => ({ category, count }));
    const color_distribution = Object.entries(colorCounts).map(([color, count]) => ({ color, count }));

    // Most worn (top 5, wear_count > 0, ordered by wear_count DESC, created_at DESC)
    const most_worn_raw = wornList
      .sort((a, b) => {
        if (b.wear_count !== a.wear_count) return b.wear_count - a.wear_count;
        return new Date(b.created_at) - new Date(a.created_at);
      })
      .slice(0, 5);

    // Never worn (wear_count = 0, ordered by created_at ASC)
    const never_worn_raw = neverWornList
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      .slice(0, 10); // Return up to 10 never worn items for the grid

    // Generate signed URLs for most_worn and never_worn items
    const generateSignedUrls = async (items) => {
      return Promise.all(items.map(async (item) => {
        let image_url = null;
        if (item.storage_path) {
          const { data, error } = await supabaseAdmin.storage
            .from('private-wardrobe')
            .createSignedUrl(item.storage_path, 3600); // 1 hour
          if (!error && data) {
            image_url = data.signedUrl;
          }
        }
        return { ...item, image_url };
      }));
    };

    const most_worn = await generateSignedUrls(most_worn_raw);
    const never_worn = await generateSignedUrls(never_worn_raw);

    res.status(200).json({
      total_items,
      worn_items,
      wardrobe_utilization,
      category_distribution,
      color_distribution,
      most_worn,
      never_worn
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
};

export const logWear = async (req, res) => {
  try {
    const userId = req.user.id;
    const { clothing_item_ids } = req.body;

    // Validation
    if (!clothing_item_ids || !Array.isArray(clothing_item_ids) || clothing_item_ids.length === 0) {
      return res.status(400).json({ error: 'Invalid request: clothing_item_ids must be a non-empty array' });
    }

    // UUID validation and deduplication
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const uniqueIds = [...new Set(clothing_item_ids)];
    
    if (!uniqueIds.every(id => uuidRegex.test(id))) {
      return res.status(400).json({ error: 'Invalid request: all IDs must be valid UUIDs' });
    }

    // Call atomic RPC function
    const { data: updatedClothes, error } = await supabaseAdmin.rpc('log_clothing_wear', {
      p_user_id: userId,
      p_clothing_item_ids: uniqueIds
    });

    if (error) {
      if (error.message && error.message.includes('invalid or do not belong')) {
        return res.status(403).json({ error: 'One or more clothing items are invalid or do not belong to the user' });
      }
      throw error;
    }

    res.status(200).json({
      success: true,
      message: 'Wear logged successfully',
      updated: updatedClothes
    });
  } catch (error) {
    console.error('Error logging wear:', error);
    res.status(500).json({ error: 'Failed to log wear due to an internal server error' });
  }
};
