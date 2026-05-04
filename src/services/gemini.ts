import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface Recipe {
  title: string;
  timeToCook: string;
  ingredients: string[];
  instructions: string[];
  chefNotes: string;
  imagePrompt: string;
}

export async function generateRecipe(ingredients: string[], mode: 'savory' | 'sweet' = 'savory'): Promise<Recipe> {
  const prompt = `I have the following ingredients: ${ingredients.join(", ")}. 
  Give me a ${mode === 'sweet' ? 'sweet dessert or snack' : 'savory meal'} that takes 5 minutes (if possible, or at least very quick).
  Tone: Funny, professional chef. Use some culinary humor but keep the instructions clear.
  Also provide a short, descriptive image prompt (imagePrompt) for this dish (e.g., "Gourmet plate of [dish name], soft lighting, 8k, professional food photography").`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: mode === 'sweet' 
        ? "You are 'Chef AI', a funny but expert pastry chef. You specialize in making amazing desserts, mug cakes, and sweet snacks from simple pantry items. You always provide a title, estimated time, ingredient list, clear steps, and a final witty remark."
        : "You are 'Chef AI', a funny but highly professional world-class chef. You specialize in making amazing savory meals from whatever is left in the fridge. You always provide a title, estimated time, ingredient list, clear steps, and a final witty remark.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          timeToCook: { type: Type.STRING },
          ingredients: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          instructions: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          chefNotes: { type: Type.STRING },
          imagePrompt: { type: Type.STRING }
        },
        required: ["title", "timeToCook", "ingredients", "instructions", "chefNotes", "imagePrompt"]
      }
    }
  });

  return JSON.parse(response.text.trim());
}
