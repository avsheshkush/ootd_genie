import { supabaseAdmin } from './config/supabase.js';

async function testSupabase() {
  const bucketName = 'private-wardrobe';
  const fileName = 'test-upload-' + Date.now() + '.txt';
  const buffer = Buffer.from('hello world');

  console.log("Uploading to Supabase...");
  const { data, error } = await supabaseAdmin.storage
    .from(bucketName)
    .upload(fileName, buffer, {
      contentType: 'text/plain',
      upsert: false
    });

  if (error) {
    console.error("Upload Error:", error);
  } else {
    console.log("Upload Success:", data);
  }
}

testSupabase();
