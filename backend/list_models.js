const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function test() {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GOOGLE_API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();
    console.log("Models:", JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("List models failed:", error);
  }
}

test();
