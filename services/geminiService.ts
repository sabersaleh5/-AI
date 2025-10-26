import { GoogleGenAI, Modality } from "@google/genai";

export async function editImageWithPrompt(
  base64Data: string,
  mimeType: string,
  prompt: string
): Promise<string> {
  // Use a try-catch block to handle potential errors from the API call
  try {
    // API key is automatically sourced from process.env.API_KEY
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const firstPart = response.candidates?.[0]?.content?.parts?.[0];

    if (firstPart && firstPart.inlineData) {
      return firstPart.inlineData.data;
    } else {
      // If the API returns a response without image data, throw a specific error
      throw new Error("No image data returned from API.");
    }
  } catch (error) {
    // Log the detailed error for debugging purposes
    console.error("Error calling Gemini API for image editing:", error);
    // Re-throw a user-friendly error to be caught by the calling function
    throw new Error("Failed to communicate with the Gemini API for image editing.");
  }
}

export async function mergeImagesWithPrompt(
  base64Data1: string,
  mimeType1: string,
  base64Data2: string,
  mimeType2: string,
  prompt: string
): Promise<string> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data1,
              mimeType: mimeType1,
            },
          },
          {
            inlineData: {
              data: base64Data2,
              mimeType: mimeType2,
            },
          },
          {
            text: prompt || "Merge these two images together in a creative way.",
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const firstPart = response.candidates?.[0]?.content?.parts?.[0];

    if (firstPart && firstPart.inlineData) {
      return firstPart.inlineData.data;
    } else {
      throw new Error("No image data returned from API.");
    }
  } catch (error) {
    console.error("Error calling Gemini API for merging images:", error);
    throw new Error("Failed to communicate with the Gemini API for merging images.");
  }
}