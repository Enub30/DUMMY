// import { EnhancedContext } from "../../types/ai-chat.types";
import { getAvailableAPIKeys } from "../config/api-config";
import { callGeminiAPI } from "./gemini-provider";
import { callXAIAPI } from "./xai-provider";

/**
 * ✅ Strongly-typed provider message and result
 */
export type ProviderRole = "user" | "assistant" | "system";
export interface ProviderMessage {
  role: ProviderRole;
  content: string;
  roleContext?: string;
}
export interface ProviderResult {
  content: string;
  provider: "gemini" | "xai";
  confidence: number;
}

/**
 * ✅ Runtime guard for inbound message arrays
 * - trims, filters empties
 * - clamps role
 * - limits extreme payload size (basic safety)
 */
function sanitizeMessages(messages: ProviderMessage[]): ProviderMessage[] {
  const ALLOWED: ProviderRole[] = ["user", "assistant", "system"];
  const safe = (messages || [])
    .map((m) => ({
      role: ALLOWED.includes(m?.role as ProviderRole)
        ? (m.role as ProviderRole)
        : "user",
      content: typeof m?.content === "string" ? m.content : String(m?.content ?? ""),
      roleContext:
        typeof m?.roleContext === "string" && m.roleContext.trim().length > 0
          ? m.roleContext.trim()
          : undefined,
    }))
    .filter((m) => m.content.trim().length > 0);

  // Basic hard cap to avoid mega payloads (tune as needed)
  const MAX_MESSAGES = 200;
  return safe.slice(-MAX_MESSAGES);
}

/**
 * API Provider Factory for managing different AI providers
 */
export class APIProviderFactory {
  /**
   * Try to get response from available API providers in order of preference
   */
  static async getResponse(
    messages: ProviderMessage[],
    isBusinessRelated: boolean,
    activeRole: string,
    isRoleSwitch: boolean
  ): Promise<ProviderResult> {
    const apiKeys = getAvailableAPIKeys();

    const safeMessages = sanitizeMessages(messages);

    // Try Gemini first if available
    if (apiKeys.gemini) {
      try {
        console.log("Trying Gemini API...");
        const response = await callGeminiAPI(
          safeMessages,
          apiKeys.gemini,
          isBusinessRelated,
          activeRole,
          isRoleSwitch
        );
        console.log("Gemini response received in route.ts");
        return {
          content: response,
          provider: "gemini",
          confidence: 95,
        };
      } catch (error) {
        console.log("Gemini API failed:", error);
      }
    }

    // Try XAI if Gemini fails
    if (apiKeys.xai) {
      try {
        console.log("Trying XAI API...");
        const response = await callXAIAPI(
          safeMessages,
          apiKeys.xai,
          isBusinessRelated,
          activeRole
        );
        console.log("XAI response received");
        return {
          content: response,
          provider: "xai",
          confidence: 90,
        };
      } catch (error) {
        console.log("XAI API failed:", error);
      }
    }

    // If no API providers work, throw error to trigger fallback
    throw new Error("No API providers available");
  }

  /**
   * Get available providers
   */
  static getAvailableProviders(): string[] {
    const apiKeys = getAvailableAPIKeys();
    const providers: string[] = [];

    if (apiKeys.gemini) providers.push("gemini");
    if (apiKeys.xai) providers.push("xai");

    return providers;
  }
}
