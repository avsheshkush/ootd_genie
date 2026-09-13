import { executeWithFallback } from './services/aiManager.js';

async function testFallback() {
  console.log("Starting fallback test...");

  let failOnce = true;

  try {
    const result = await executeWithFallback(async (aiClient) => {
      if (failOnce) {
        failOnce = false;
        console.log("Simulating 429 Quota Error on this key!");
        const error = new Error("Resource has been exhausted (e.g. check quota).");
        error.status = 429;
        throw error;
      }

      console.log("Executing successful request...");
      return { success: true };
    });

    console.log("Result:", result);
  } catch (error) {
    console.error("Test failed with error:", error.message);
  }
}

testFallback();
