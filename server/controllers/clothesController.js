import { v4 as uuidv4 } from 'uuid';
import { supabaseAdmin } from '../config/supabase.js';
import { extractClothingAttributes } from '../services/visionService.js';
import { ClothingSchema } from '../schemas/clothesSchema.js';

export const uploadCloth = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided.' });
  }

  const fileExt = req.file.mimetype.split('/')[1] || 'jpeg';
  const fileName = `${req.user.id}/${uuidv4()}.${fileExt}`;
  const bucketName = 'private-wardrobe';
  
  let storageUploadSuccess = false;
  
  try {
    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from(bucketName)
      .upload(fileName, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false
      });

    if (uploadError) {
      console.error('Supabase Storage error:', uploadError);
      return res.status(500).json({ error: 'Failed to upload image to storage.' });
    }
    
    storageUploadSuccess = true;

    // Vision AI extraction
    const rawAiTags = await extractClothingAttributes(req.file.buffer, req.file.mimetype);
    
    // Zod validation (fallback defaults handled if we use .parse)
    const validTags = ClothingSchema.parse(rawAiTags);

    // Insert to DB
    const { data: insertedCloth, error: dbError } = await supabaseAdmin
      .from('clothes')
      .insert({
        user_id: req.user.id,
        storage_path: fileName,
        category: validTags.category,
        subtype: validTags.subtype || null,
        primary_color: validTags.primary_color || null,
        pattern: validTags.pattern || 'unknown',
        fit: validTags.fit || 'unknown',
        length: validTags.length || 'unknown',
        formality: validTags.formality || 'unknown'
      })
      .select()
      .single();

    if (dbError) {
      throw dbError; // Trigger catch block to rollback storage
    }

    return res.status(201).json({ message: 'Clothing uploaded successfully', cloth: insertedCloth });

  } catch (error) {
    console.error('Error during clothing upload pipeline:', error);
    import('fs').then(fs => fs.appendFileSync('upload_error_log.txt', error.stack + '\n'));
    
    // Critical Rollback
    if (storageUploadSuccess) {
      console.log(`Rolling back storage upload for: ${fileName}`);
      await supabaseAdmin.storage.from(bucketName).remove([fileName]);
    }
    
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: 'AI output validation failed', details: error.errors });
    }

    return res.status(500).json({ error: 'Internal server error during upload pipeline.' });
  }
};

export const getClothes = async (req, res) => {
  try {
    const { data: clothes, error } = await supabaseAdmin
      .from('clothes')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Attach short-lived signed URLs
    const clothesWithUrls = await Promise.all(clothes.map(async (item) => {
      const { data: urlData, error: urlError } = await supabaseAdmin.storage
        .from('private-wardrobe')
        .createSignedUrl(item.storage_path, 3600); // 1 hour

      return {
        ...item,
        image_url: urlError ? null : urlData.signedUrl
      };
    }));

    res.status(200).json(clothesWithUrls);
  } catch (error) {
    console.error('Error fetching clothes:', error);
    res.status(500).json({ error: 'Failed to fetch clothing items' });
  }
};

export const updateCloth = async (req, res) => {
  const { id } = req.params;
  try {
    // Validate request body
    const updateData = ClothingSchema.partial().parse(req.body);

    const { data: updatedCloth, error } = await supabaseAdmin
      .from('clothes')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) {
      throw error; 
    }
    
    if (!updatedCloth) {
        return res.status(404).json({ error: 'Clothing item not found or unauthorized' });
    }

    res.status(200).json({ message: 'Clothing item updated', cloth: updatedCloth });
  } catch (error) {
    console.error('Error updating cloth:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to update clothing item' });
  }
};

export const deleteCloth = async (req, res) => {
  const { id } = req.params;
  try {
    // 1. Fetch item to get storage_path (ensure user owns it)
    const { data: cloth, error: fetchError } = await supabaseAdmin
      .from('clothes')
      .select('storage_path')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (fetchError || !cloth) {
      return res.status(404).json({ error: 'Clothing item not found or unauthorized' });
    }

    // 2. Delete from storage
    if (cloth.storage_path) {
      const { error: storageError } = await supabaseAdmin.storage
        .from('private-wardrobe')
        .remove([cloth.storage_path]);
        
      if (storageError) {
        console.error('Failed to remove image from storage:', storageError);
        throw storageError;
      }
    }

    // 3. Delete from DB
    const { error: dbError } = await supabaseAdmin
      .from('clothes')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (dbError) throw dbError;

    res.status(200).json({ message: 'Clothing item deleted successfully' });
  } catch (error) {
    console.error('Error deleting cloth:', error);
    res.status(500).json({ error: 'Failed to delete clothing item' });
  }
};
