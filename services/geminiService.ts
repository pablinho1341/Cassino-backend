import { GoogleGenAI } from "@google/genai";
import { Track } from "../types";

// Safety check for API key availability
const hasApiKey = !!process.env.API_KEY;

let ai: GoogleGenAI | null = null;
if (hasApiKey) {
  ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
}

const getFallbackIntro = (track: Track): string => {
  const templates = [
    `Coming up next, the sounds of ${track.artist}.`,
    `Now playing ${track.title}. Pure luxury.`,
    `Vibes provided by ${track.artist}. Enjoy.`,
    `Let's keep the night moving with ${track.title}.`,
    `Exclusive for our VIPs: ${track.artist}.`,
    `Ladies and gentlemen, ${track.title}.`
  ];
  return templates[Math.floor(Math.random() * templates.length)];
};

export const generateDJIntro = async (track: Track): Promise<string> => {
  if (!ai) {
    return getFallbackIntro(track);
  }

  try {
    const model = 'gemini-3-flash-preview';
    const prompt = `
      You are a smooth, sophisticated, luxury casino DJ in a high-roller VIP lounge in Las Vegas.
      Generate a very short (max 15 words), hype intro for the song "${track.title}" by "${track.artist}" (Genre: ${track.genre}).
      Tone: Exclusive, expensive, cool.
      Do not use hashtags. Just the spoken line.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Flash model, fast response needed
      }
    });

    return response.text || getFallbackIntro(track);
  } catch (error: any) {
    // Gracefully handle Quota Exceeded (429) without alarming the user or developer console
    if (error?.status === 429 || error?.code === 429 || error?.message?.includes('429') || error?.message?.includes('quota')) {
      console.warn("Gemini API Quota Exceeded. Switching to local DJ fallback.");
      return getFallbackIntro(track);
    }
    
    console.error("Gemini API Error:", error);
    return getFallbackIntro(track);
  }
};