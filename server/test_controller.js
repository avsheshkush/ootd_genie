import { uploadCloth } from './controllers/clothesController.js';
import fs from 'fs';

async function testUploadController() {
  const req = {
    user: { id: 'test-user-123' },
    file: {
      mimetype: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64'),
    }
  };

  const res = {
    status: (code) => {
      console.log('Status set to:', code);
      return res;
    },
    json: (data) => {
      console.log('Response JSON:', data);
      return res;
    }
  };

  try {
    await uploadCloth(req, res);
  } catch (err) {
    console.error('Test script caught error:', err);
  }
}

testUploadController();
