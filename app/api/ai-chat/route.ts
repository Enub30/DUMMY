"use server"
import { type NextRequest, NextResponse } from "next/server";
import { AIChatRequest, AIChatResponse } from "../../../types/ai-chat.types";
import { getAvailableAPIKeys } from "../../../lib/config/api-config";
import { isBusinessRelated } from "../../../lib/services/message-classifier";
// import { generateFallbackResponse } from "../../lib/services/fallBackResponse";
import { APIProviderFactory } from "../../../lib/providers/api-provider-factory";
import {
  // logRequest,
  logAPIKeys,
  logBusinessClassification,
  logFallbackUsage,
  logError,
} from "../../../lib/utils/logging-utils";

// 🔧 Local, lightweight fallback generator to remove undeclared imports/vars.
function FallbackResponse(
  lastMessage: string,
  businessRelated: boolean,
  activeRole: string
): string {
  const intro = `As your ${activeRole}, here's a quick, actionable next step.`;
  const base =
    lastMessage?.trim().length > 0
      ? `You asked: "${lastMessage}".`
      : `You haven't asked a specific question yet.`;
  const biz = businessRelated
    ? `This looks business-related. I'll keep it practical and outcome-focused.`
    : `This doesn't look strictly business-related, but I'll still give a clear, helpful direction.`;
  const steps =
    `\n\nNext steps:\n` +
    `1) Clarify your goal in one sentence.\n` +
    `2) List 3 constraints (time, budget, resources).\n` +
    `3) Share any data you have; I'll turn it into a concrete plan.`;
  return `${intro}\n\n${base}\n${biz}${steps}`;
}


/**
 * Main API endpoint for AI chat with executive role personas
 * Handles message processing, role-based responses, and API fallbacks
 */
export async function POST(request: NextRequest) {
  try {
    const {
      messages,
      activeRole,
      isRoleSwitch,
    }: AIChatRequest = await request.json();

    const lastMessage = messages[messages.length - 1]?.content || "";

    // Check for available API keys
    const apiKeys = getAvailableAPIKeys();
    logAPIKeys(apiKeys);

    // Business-related keywords for classification
    const businessRelated = isBusinessRelated(lastMessage);
    logBusinessClassification(businessRelated);

    // Try to get response from API providers
    try {
      const apiResponse = await APIProviderFactory.getResponse(
        messages,
        businessRelated,
        activeRole,
        isRoleSwitch
      );

      console.log(apiResponse)

      return NextResponse.json({
        content: apiResponse.content,
        isBusinessRelated: businessRelated,
        confidence: apiResponse.confidence,
        activeRole,
      } as AIChatResponse);
    } catch (error) {
      console.log("server error in generating AI response",error)
      // If API providers fail, use fallback response
      logFallbackUsage();

      return NextResponse.json({
        content:FallbackResponse(
          lastMessage,
          businessRelated,

          activeRole,
        ),
        fallbackMode: true,
        isBusinessRelated: businessRelated,
        confidence: 80,
        activeRole,
      } as AIChatResponse);
    }
  } catch (error) {
    logError(error, "AI chat");
    return NextResponse.json(
      {
        content:
          "I apologize for the technical difficulty. As your business advisor, I'm still here to help with your questions. Could you please try rephrasing your question?",
        fallbackMode: true,
        confidence: 50,
        error: true,
      } as AIChatResponse,
      { status: 500 }
    );
  }
}
