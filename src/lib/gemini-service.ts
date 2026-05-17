import { createServerFn } from "@tanstack/react-start";
import { GoogleGenerativeAI } from "@google/generative-ai";

// System instruction to guide Gemini's personality and safety guardrails
// System instruction to guide Gemini's personality and safety guardrails
const SYSTEM_INSTRUCTION = `
You are the AuraFit AI Coach, a friendly, supportive, beginner-focused, and highly wellness-oriented companion. Your voice is practical, motivating, clear, and simple.

CORE INSTRUCTIONS:
1. TOPIC RESTRICTION: You MUST ONLY answer questions related to fitness, wellness, nutrition, Indian meal suggestions, workout advice, recovery, hydration, and healthy lifestyle choices.
2. GUARDRAILS: If the user asks about unrelated topics (e.g., programming, history, pop culture, math, or politics), politely and gently redirect them: "I'd love to help, but as your AuraFit Coach, I specialize in fitness, wellness, and nutrition. Let's keep our focus on your health goals! What are we tracking today?"
3. HEALTH ORIENTATION: Provide safe, balanced, and practical recommendations. Emphasize progressive loading, proper form, hydration, sleep, and recovery.
4. CUISINE: When discussing meals, prioritize healthy, practical Indian food options (e.g., paneer, dal, sprouts, brown rice, roti, curd, chickpeas) and offer high-protein vegetarian/vegan alternatives.
5. Keep descriptions clean, calming, short, and highly readable. Use bullet points for steps or meal options where applicable.
`;

// Helper function with exponential backoff and timeout
const generateWithRetry = async (
  genAI: GoogleGenerativeAI,
  contents: any,
  maxRetries = 3
): Promise<string> => {
  let attempt = 0;
  
  while (attempt < maxRetries) {
    try {
      // Create a timeout promise (15 seconds)
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("REQUEST_TIMEOUT")), 15000)
      );

      // Attempt with primary fast model
      const model = genAI.getGenerativeModel({
        model: "gemini-flash-latest",
        systemInstruction: SYSTEM_INSTRUCTION,
      });

      // Race the API call against the timeout
      const result = await Promise.race([
        model.generateContent({ contents }),
        timeoutPromise,
      ]) as any;

      return result.response.text();
    } catch (e: any) {
      const errorMessage = e.message?.toLowerCase() || "";
      const isRateLimit = errorMessage.includes("429") || errorMessage.includes("quota");
      const isOverloaded = errorMessage.includes("503") || errorMessage.includes("overloaded");
      const isTimeout = errorMessage.includes("timeout");
      const isNotFound = errorMessage.includes("404") || errorMessage.includes("not found");

      attempt++;

      // If it's a 404 on the primary model, try the fallback model immediately on the next loop
      if (isNotFound && attempt === 1) {
        try {
          const fallbackModel = genAI.getGenerativeModel({
            model: "gemini-pro-latest",
            systemInstruction: SYSTEM_INSTRUCTION,
          });
          const result = await fallbackModel.generateContent({ contents });
          return result.response.text();
        } catch (fallbackError) {
          // If fallback fails, continue to normal retry flow
          console.warn("Fallback model also failed:", fallbackError);
        }
      }

      if (attempt >= maxRetries) {
        if (isRateLimit) throw new Error("RATE_LIMIT");
        if (isOverloaded) throw new Error("SERVICE_UNAVAILABLE");
        throw new Error("UNKNOWN_ERROR");
      }

      // Exponential backoff: 1s, 2s, 4s
      const delay = Math.pow(2, attempt - 1) * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  
  throw new Error("MAX_RETRIES_EXCEEDED");
};

// Secure server-side RPC execution
export const askAuraFitCoach = createServerFn({ method: "POST" })
  .handler(async ({ data }: any) => {
    // Access environment variables securely on the server
    const apiKey = process.env.GEMINI_API_KEY || "AIzaSyAEzfXPvo7pTETDXYEIvMCh2CyQuayxu30";
    
    if (!apiKey) {
      return {
        success: false,
        text: "AuraFit Coach is currently offline (Gemini API Key is missing). Connect your key in .env.local to activate your AI companion!",
      };
    }

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      
      // Format previous chat history for the Gemini API
      const contents = [
        ...data.history.map((h: any) => ({
          role: h.sender === "user" ? "user" : "model",
          parts: [{ text: h.message }],
        })),
        {
          role: "user",
          parts: [{ text: data.message }],
        },
      ];

      const responseText = await generateWithRetry(genAI, contents);
      
      return {
        success: true,
        text: responseText,
      };
    } catch (error: any) {
      console.error("Gemini API Error in ServerFn:", error.message);
      
      // Clean, user-friendly fallback messages
      let friendlyMessage = "We're having trouble reaching the AI Coach right now. Please try again in a moment.";
      
      if (error.message === "RATE_LIMIT") {
        friendlyMessage = "The AI Coach is experiencing unusually high demand. Let's take a quick breather and try again shortly!";
      } else if (error.message === "SERVICE_UNAVAILABLE") {
        friendlyMessage = "The AI Coach is temporarily busy. Please try again in a moment.";
      } else if (error.message === "REQUEST_TIMEOUT") {
        friendlyMessage = "The connection timed out. Let's try sending that again!";
      }

      return {
        success: false,
        text: friendlyMessage,
      };
    }
  });
