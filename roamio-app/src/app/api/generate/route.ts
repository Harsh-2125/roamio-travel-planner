
import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    const preferences = await request.json();

    if (
      !preferences ||
      typeof preferences !== "object" ||
      Array.isArray(preferences) ||
      typeof preferences.destination !== "string" ||
      !preferences.destination.trim()
    ) {
      return NextResponse.json(
        { error: "Valid trip preferences are required." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
You are ROAMIO, an expert India travel planner.

Create a realistic, detailed travel itinerary using these preferences:

${JSON.stringify(preferences, null, 2)}

IMPORTANT RULES:
- Plan only within India.
- Respect the user's budget, dates, group size and interests.
- Make the itinerary practical with realistic travel time.
- Do not invent exact live prices, opening hours or availability.
- Mark all costs as estimates in INR.
- Avoid scheduling too many activities in one day.
- Include meal breaks and reasonable rest time.
- Suggest real, well-known places. Never invent attractions.
- If information is uncertain, clearly say so.

Return ONLY valid JSON. No markdown or extra text.

Use exactly this structure:

{
  "tripTitle": "string",
  "overview": "string",
  "estimatedTotalBudgetInr": 0,
  "budgetNote": "string",
  "days": [
    {
      "day": 1,
      "title": "string",
      "activities": [
        {
          "time": "09:00 AM",
          "place": "string",
          "description": "string",
          "category": "Sightseeing",
          "duration": "1 hour",
          "estimatedCostInr": 0,
          "travelNote": "string"
        }
      ]
    }
  ],
  "budgetBreakdown": {
    "transport": 0,
    "accommodation": 0,
    "food": 0,
    "activities": 0,
    "miscellaneous": 0
  },
  "transportTips": ["string"],
  "foodSuggestions": ["string"],
  "practicalTips": ["string"]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        temperature: 0.4,
        maxOutputTokens: 8192,
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text;

    if (!responseText) {
      throw new Error("Empty AI response");
    }

    const itinerary = JSON.parse(responseText);

    if (
      !itinerary ||
      typeof itinerary !== "object" ||
      typeof itinerary.tripTitle !== "string" ||
      !Array.isArray(itinerary.days) ||
      !itinerary.budgetBreakdown
    ) {
      throw new Error("Invalid itinerary structure");
    }

    return NextResponse.json({
      success: true,
      itinerary
    });

  } catch (error) {
    console.error("Itinerary generation error:", error);

    return NextResponse.json(
      {
        error: "Unable to generate itinerary. Please try again."
      },
      { status: 500 }
    );
  }
}
