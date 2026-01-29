require('dotenv').config();
const fs = require("fs");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-3-flash-preview",
});

async function extractCaptchaText(imagePath) {
    try{
  const imageBuffer = fs.readFileSync(imagePath);
  const base64Image = imageBuffer.toString("base64");

  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType: "image/png",
    },
  };

  const result = await model.generateContent([
    "Extract the text from this image. Return only the characters, no explanation.",
    imagePart,
  ]);

  return result.response.text().trim();
    } catch (error) {
      console.error("Error extracting text:", error);
      throw error;
}
}

module.exports = { extractCaptchaText };