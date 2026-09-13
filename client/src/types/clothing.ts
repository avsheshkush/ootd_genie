export interface ClothingItem {
  id: string;
  user_id: string;
  storage_path: string;
  image_url?: string;
  category: string;
  subtype: string | null;
  primary_color: string | null;
  pattern: string | null;
  fit: string | null;
  length: string | null;
  formality: string | null;
  created_at: string;
  wear_count?: number;
  last_worn?: string;
}
