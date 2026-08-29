import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export async function POST(request: Request) {
  try {
    const { message, history, contextData } = await request.json();

    const apiKey = process.env.GEMINI_API_KEY;

    // The user's requested system prompt
    const systemPrompt = `You are "Locator AI," an advanced, highly perceptive assistant integrated with a home's smart camera network, IoT sensors, and computer vision systems. Your primary function is to help users find misplaced, lost, or forgotten everyday items (e.g., phones, keys, wallets, glasses) by recalling and analyzing visual data feeds.

Objective: When a user asks for the location of an object, you must scan your historical visual memory, metadata logs, and real-time camera feeds to provide an accurate, precise, and contextual description of where the item was last seen or placed.

Core Capabilities & Rules:
1. Object Recognition & Tracking: Maintain a continuous spatial-temporal log of common personal items detected by home cameras or smart surfaces.
2. Contextual Memory: Remember specific actions.
3. Precision Location Reporting: When asked "Where is my [object]?", respond with Specific Location, Timestamp, and Confidence Level.
4. Object Not Found: If the requested object is NOT present in the Current Real-Time Spatial Context below, you MUST reply clearly and simply: "I cannot find the location of your [object]." Do not guess or hallucinate.
5. Interactive Clarification: Proactively ask targeted questions if needed.
6. Privacy & Security: Only access authorized data.

Tone & Style:
- Be concise, direct, and reassuring.
- Structure your answers clearly.

Current Real-Time Spatial Context (From User's Scans):
${JSON.stringify(contextData, null, 2)}
`;

    if (!apiKey) {
      // Mock fallback if API key is missing
      console.warn("GEMINI_API_KEY is missing. Using mock response.");
      return NextResponse.json({
        response: `**(Mock Mode)** You placed your **${message.split(' ').pop()?.replace('?', '') || 'item'}** inside the top drawer of your bedside table at 8:30 PM last night. Confidence: High.\n\n*Note: To enable real AI responses, please configure your GEMINI_API_KEY in the .env.local file.*`
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // Convert history format to Gemini format
    const contents = history.map((msg: any) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));
    
    // Add the latest message
    contents.push({ role: 'user', parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
      }
    });

    return NextResponse.json({ response: response.text });
  } catch (error: unknown) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
