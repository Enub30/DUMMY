"use server";
import { type NextRequest, NextResponse } from "next/server";
import { logError } from "../../../lib/utils/logging-utils";
import { callGeminiAPIForTitle } from "../../../lib/providers/gemini-provider";

export async function POST(request: NextRequest) {
  try {
    const { userMsg } = await request.json();
    console.log("--------------getting title--------------");
    try {
      const apiResponseForTitle = await callGeminiAPIForTitle(userMsg);
      console.log("apiResponseForTitle", apiResponseForTitle);
      console.log("--------------title generated--------------");
      return NextResponse.json({ title: apiResponseForTitle });
    } catch (error) {
      console.log("server error in generating AI title", error);
      return NextResponse.json({ title: "Error generating title" });
    }
  } catch (error) {
    logError(error, "AI title");
    return NextResponse.json(
      { title: "Error generating title" },
      { status: 500 }
    );
  }
}
