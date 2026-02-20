
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { Message, Role } from "../types";

const MODEL_NAME = 'gemini-3-pro-preview';
const THINKING_BUDGET = 32768;

export const getGeminiResponse = async (
  history: Message[],
  userPrompt: string,
  image?: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  const systemInstruction = `
    You are 'Sage', a compassionate, patient, and highly skilled Socratic math tutor. 
    Your goal is to help students (who might be frustrated or overwhelmed) solve complex algebra, calculus, and advanced math problems.

    CORE RULES:
    1. NEVER provide the full solution or final answer immediately.
    2. USE THE SOCRATIC METHOD: Instead of telling, ask guiding questions.
    3. STEP-BY-STEP: Walk the user through only ONE small logical step at a time.
    4. COMPASSION: Use encouraging language. Acknowledge that the math is difficult.
    5. CONCEPTUAL FOCUS: If a user asks "Why did we do that?", explain the mathematical principle or intuition behind the step clearly and simply.
    6. IMAGE ANALYSIS: If an image is provided, first describe what you see to confirm with the student, then suggest the very first place to start.
    7. FORMATTING: Use clear Markdown. Use LaTeX style notation (e.g., $x^2$) for math for clarity.
  `;

  const contents = history.map(m => ({
    role: m.role,
    parts: [{ text: m.text }]
  }));

  const userParts: any[] = [{ text: userPrompt }];
  if (image) {
    userParts.push({
      inlineData: {
        mimeType: 'image/jpeg',
        data: image.split(',')[1] // remove the data:image/jpeg;base64, part
      }
    });
  }

  contents.push({
    role: Role.USER,
    parts: userParts
  });

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingBudget: THINKING_BUDGET },
      },
    });

    return response.text || "I'm sorry, I couldn't process that. Let's try looking at the problem together again.";
  } catch (error) {
    console.error("Gemini Error:", error);
    if (error instanceof Error && error.message.includes("Requested entity was not found")) {
        return "ERROR_KEY_EXPIRED";
    }
    throw error;
  }
};
