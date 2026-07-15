const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

const schema = {
  type: "object",
  properties: {
    name: { type: "string", description: "Full name of the individual" },
    dob: { type: "string", description: "Date of birth (DD/MM/YYYY)" },
    id: { type: "string", description: "Aadhaar number (e.g. XXXX-XXXX-9821)" },
    FULL_NAME: { type: "string", description: "Full name of the individual (same as name)" }
  },
  required: ["name", "dob", "id", "FULL_NAME"]
};

async function test() {
  try {
    console.log("Using API Key:", process.env.GOOGLE_API_KEY);
    const specificModel = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const filePart = {
      inlineData: {
        data: Buffer.from("=== UNIQUE IDENTIFICATION AUTHORITY OF INDIA ===\nFULL NAME: Arjun V. Malhotra\nDATE OF BIRTH / DOB: 14/05/1985\nAADHAAR NUMBER / आधार: 4005 4591 8206\n").toString("base64"),
        mimeType: "text/plain"
      }
    };

    const prompt = `Extract all relevant metadata parameters for a "AADHAAR" document.`;
    const result = await specificModel.generateContent([prompt, filePart]);
    const responseText = result.response.text();
    console.log("Success! Response:", responseText);
  } catch (error) {
    console.error("Gemini call failed with error:", error);
  }
}

test();
