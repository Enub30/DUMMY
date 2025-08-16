// import { EnhancedContext } from "../../types/ai-chat.types";
import { API_ENDPOINTS, GENERATION_CONFIG } from "../config/api-config";
import { generatePersonaDescription } from "../services/personaDescription-service";

/**
 * ✅ Local type for provider messages (kept in-file to avoid external deps)
 */
type ProviderRole = "user" | "assistant" | "system";
interface ProviderMessage {
  role: ProviderRole;
  content: string;
  roleContext?: string;
}

function toGeminiRole(role: ProviderRole): "user" | "model" {
  return role === "assistant" ? "model" : "user";
}

export async function callGeminiAPI(
  messages: ProviderMessage[],
  apiKey: string,
  isBusinessRelated: boolean, // kept for signature consistency (unused in body)
  activeRole: string,
  isRoleSwitch: boolean
): Promise<string> {
  // ✅ Generate persona description using your service
  const personaDescription = generatePersonaDescription(activeRole);

  // ✅ Build system instruction with persona awareness and context
  let systemInstructionText =
    personaDescription +
    "\n\nYou will see previous messages from different expert personas, e.g. [CEO], [CTO], [Idea Validator]." +
    " So now you need to ONLY respond as the currently active persona: [" +
    activeRole.toUpperCase() +
    "]. Use the full conversation history for context, but do not answer as previous personas. Do NOT include persona tags in your response.";

  // Instruct the AI not to reveal its underlying model or training
  systemInstructionText +=
    "\n\nDo NOT mention that you are a large language model, an AI, or that you were trained by Google or any other specific company. Do not refer to yourself as an AI assistant. Simply act as the role you are given (e.g., CRO, COO, CEO).";

  // General instruction
  systemInstructionText +=
    "\n\nUse the conversation history for context and respond to the latest user message. Only use natural language.";

  // ✅ Runtime normalization/safety (trim + filter)
  const safeMessages = (messages || [])
    .map((m) => ({
      role: m?.role ?? "user",
      content:
        typeof m?.content === "string" ? m.content : String(m?.content ?? ""),
      roleContext:
        typeof m?.roleContext === "string" && m.roleContext.trim().length > 0
          ? m.roleContext.trim()
          : undefined,
    }))
    .filter((m) => m.content.trim().length > 0);

  // ✅ Prepare the 'contents' array (chat history + current message)
  const contentsPayload = safeMessages.map((msg) => {
    const geminiRole = toGeminiRole(msg.role);
    return {
      role: geminiRole,
      parts: [{ text: msg.content }],
    };
  });

  // ✅ Construct the full request body for the Gemini API
  const requestBody = {
    system_instruction: {
      parts: [{ text: systemInstructionText }],
    },
    contents: contentsPayload,
    generationConfig: GENERATION_CONFIG.gemini,
  };

  console.log("requestBody", requestBody);

  // ✅ Call the Gemini API
  const response = await fetch(`${API_ENDPOINTS.gemini}?key=${apiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  // ✅ Handle API response
  if (!response.ok) {
    const errorText = await response.text();
    console.error("Gemini API error:", response.status, errorText);
    throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();

  // ✅ Safely extract text (Gemini JSON shape)
  const raw =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ??
    data?.candidates?.[0]?.content?.parts?.[0]?.inline_data?.data ??
    "";

  if (typeof raw !== "string" || raw.trim().length === 0) {
    throw new Error(
      "Invalid Gemini API response: No text content found in candidates."
    );
  }

  // ✅ Post-process cleanup
  const output = raw
    // Remove leading spaces/tabs from each line
    .replace(/^[^\S\n]+/gm, "")
    // Collapse multiple consecutive newlines into just one
    .replace(/\n{2,}/g, "\n")
    // Remove extra blank lines at the end
    .replace(/\n+$/g, "")
    // Remove any leftover markers
    .replace(/\[HISTORY\]/gi, "")
    .replace(/\[CURRENT\]/gi, "");

  return output.trim();
}

export async function callGeminiAPIForTitle(userMsg:string){
  
  const systemInstructionText = "You are a helpful assistant that generates a title for a chat session. The title should be of 2 to 3 words that captures the essence of the conversation and must be meaningful. The title should be no more than 3 words.";

  const requestBody = {
    system_instruction: {
      parts: [{ text: systemInstructionText }],
    },
    contents: [{
      role: "user",
      parts: [{ text: userMsg }],
    }],
    generationConfig: GENERATION_CONFIG.gemini,
  };

  const response = await fetch(`${API_ENDPOINTS.gemini}?key=${process.env.GEMINI_API_KEY}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  const data = await response.json();

  const raw =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ??
    data?.candidates?.[0]?.content?.parts?.[0]?.inline_data?.data ??
    "";

  if (typeof raw !== "string" || raw.trim().length === 0) {
    throw new Error(
      "Invalid Gemini API response: No text content found in candidates."
    );
  }

  return raw.trim();
}