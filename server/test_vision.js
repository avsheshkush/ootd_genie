import { extractClothingAttributes } from './services/visionService.js';
import fs from 'fs';

async function testVision() {
  try {
    const buffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
    const result = await extractClothingAttributes(buffer, 'image/png');
    console.log("Vision AI Result:", result);
  } catch (err) {
    console.error("Test Error:", err);
  }
}

testVision();
