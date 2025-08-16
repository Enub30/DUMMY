import { API_ENDPOINTS, GENERATION_CONFIG } from "../config/api-config";
import { generatePersonaDescription } from "../services/personaDescription-service";

/**
 * Message structure for chat history
 */
export interface ChatMessage {
  id?: string;
  role: "user" |"system"| "assistant";
  content: string;
  timestamp?: Date;
  activeRole?: string;
}

/**
 * Calls XAI API with role-based persona descriptions
 * Mirrors structure of Gemini provider for consistency and type safety
 */
export async function callXAIAPI(
  messages: ChatMessage[],
  apiKey: string,
  isBusinessRelated: boolean, // kept for API parity
  activeRole: string
): Promise<string> {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error("No messages provided for XAI API call.");
  }
  if (!apiKey) {
    throw new Error("Missing XAI API key.");
  }

  // Generate dynamic persona description like in geminiProvider
  const personaDescription = generatePersonaDescription(activeRole);

  // System instruction — mirrors Gemini approach
  let systemInstructionText =
    personaDescription +
    "\n\nYou will see previous messages from different expert personas, e.g. [CEO], [CTO], [Idea Validator]." +
    " Only respond as the currently active persona: [" +
    activeRole.toUpperCase() +
    "]. Use the full conversation history for context, but do not answer as previous personas. Do NOT include persona tags in your response.";

  systemInstructionText +=
    "\n\nDo NOT mention that you are an AI or large language model. Just act as the role you are given.";

  systemInstructionText +=
    "\n\nUse the conversation history for context and respond naturally to the latest user message.";

  // Prepare OpenAI-compatible message format for XAI
  const formattedMessages = messages.map((msg) => ({
    role: msg.role,
    content: msg.content,
  }));

  try {
    const response = await fetch(API_ENDPOINTS.xai, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-beta",
        messages: [
          { role: "system", content: systemInstructionText },
          ...formattedMessages.slice(-8), // keep last 8 messages for context
        ],
        ...GENERATION_CONFIG.xai,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("XAI API error:", response.status, errorText);
      throw new Error(`XAI API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    // Runtime safety checks for response structure
    const output =
      data?.choices?.[0]?.message?.content
        ?.replace(/\*+/g, "")
        .replace(/#+\s*/g, "")
        .trim() || "";

    if (!output) {
      throw new Error(
        "Invalid XAI API response: No text content found in choices."
      );
    }

    return output;
  } catch (err) {
    console.error("XAI API call failed:", err);
    throw err;
  }
}
