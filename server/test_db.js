import { supabaseAdmin } from './config/supabase.js';

async function testInsert() {
  console.log("Inserting to Supabase...");
  // Use a hardcoded user_id for test if we know one, or generate a fake one
  // Let's use the user from the auth token or just a fake UUID
  const fakeUserId = '20b2ac97-4505-4b61-9e01-4c45d86d8d11';
  
  const { data, error } = await supabaseAdmin
    .from('clothes')
    .insert({
      user_id: fakeUserId,
      storage_path: 'test-upload-1789247091219.txt',
      category: 'top',
      subtype: 't-shirt',
      primary_color: 'red',
      pattern: 'solid',
      fit: 'regular',
      length: 'regular',
      formality: 'casual'
    })
    .select()
    .single();

  if (error) {
    console.error("Insert Error:", error);
  } else {
    console.log("Insert Success:", data);
  }
}

testInsert();
