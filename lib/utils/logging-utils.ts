/**
 * Centralized logging utilities for AI chat functionality
 */

/**
 * Log request details
 */
export function logRequest(
  requestBody: any,
  lastMessage: string,
  roleContext: string
) {
  console.log("--- BACKEND /api/ai-chat RECEIVED REQUEST ---");
  console.log("Full request body:", requestBody);
  console.log("Received message:", lastMessage);
  console.log("Role context:", roleContext);
}

/**
 * Log API key availability
 */
export function logAPIKeys(apiKeys: { gemini?: string; xai?: string }) {
  console.log("API Keys available:", {
    gemini: !!apiKeys.gemini,
    xai: !!apiKeys.xai,
  });
}

/**
 * Log business classification result
 */
export function logBusinessClassification(isBusinessRelated: boolean) {
  console.log("Is business related:", isBusinessRelated);
}

/**
 * Log API provider attempt
 */
export function logProviderAttempt(provider: string) {
  console.log(`Trying ${provider} API...`);
}

/**
 * Log API provider success
 */
export function logProviderSuccess(provider: string, response?: string) {
  console.log(
    `${provider} response received${response ? `: ${response}` : ""}`
  );
}

/**
 * Log API provider failure
 */
export function logProviderFailure(provider: string, error: any) {
  console.log(`${provider} API failed:`, error);
}

/**
 * Log fallback usage
 */
export function logFallbackUsage() {
  console.log("Using fallback response");
}

/**
 * Log error
 */
export function logError(error: any, context: string = "AI chat") {
  console.error(`Error in ${context}:`, error);
}
