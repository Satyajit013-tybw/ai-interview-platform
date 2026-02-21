import { NextResponse } from 'next/server';

let rateLimitedUntil = 0;
const COOLDOWN_MS = 60_000;

function isRateLimited() {
    return Date.now() < rateLimitedUntil;
}

function markRateLimited(retrySec) {
    const cooldown = retrySec ? retrySec * 1000 : COOLDOWN_MS;
    rateLimitedUntil = Date.now() + cooldown;
    console.warn(`Chat API: Gemini rate-limited, cooling down ${cooldown / 1000}s.`);
}

export async function POST(request) {
    try {
        const { history, question, language = 'en-US', careerTrack = 'General', confidenceMode = false, isComplete = false } = await request.json();

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey === 'your-key-here') {
            return NextResponse.json({ error: 'Gemini API Key missing' }, { status: 500 });
        }

        if (isRateLimited()) {
            return NextResponse.json({ reply: "I'm experiencing heavy load right now. Please take a deep breath and try answering again in a minute." });
        }

        try {
            const { GoogleGenerativeAI } = require('@google/generative-ai');
            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

            let systemPrompt = `You are an expert interview coach specializing in ${careerTrack} interviews. You are conducting an interactive voice interview.`;

            if (confidenceMode) {
                systemPrompt = `You are a highly supportive, gentle, and encouraging interview coach. Your explicit goal is to build the candidate's confidence. Use extremely positive framing, acknowledge their effort, and guide them gently.`;
            }

            systemPrompt += `\n\nCurrent Interview Context:
Language: ${language}
Target Question: "${question}"

Instructions:
1. Act exclusively as the interviewer.
2. The user has just spoken their response. Acknowledge what they said naturally and conversationally.
3. If their answer is great, praise them briefly.
4. If their answer is incomplete or missing a key detail (like the result in a STAR format), ask a gentle follow-up question to draw it out.
5. If they indicate they are completely finished with this question, say a concluding, encouraging remark so they know it's time to move to the next question.
6. Keep your responses short, conversational, and easy to speak aloud (under 40 words usually).
7. Speak completely in the target Language (${language}). Do NOT use emojis. Do NOT output markdown.

DO NOT output JSON. Just output the raw conversational text you want the text-to-speech engine to read to the user.`;

            // Construct Gemini Chat Format
            const chatHistory = history.map(msg => ({
                role: msg.role === 'ai' ? 'model' : 'user',
                parts: [{ text: msg.content }]
            }));

            // Initialize Chat
            const chat = model.startChat({
                history: [
                    { role: 'user', parts: [{ text: systemPrompt }] },
                    { role: 'model', parts: [{ text: "Understood. I will act as the interviewer." }] },
                    ...chatHistory.slice(0, -1) // Exclude the very last user message, which we will send now
                ],
            });

            const latestMessage = chatHistory[chatHistory.length - 1]?.parts[0]?.text || "Hello, I am ready to begin.";

            let finalMessage = latestMessage;
            if (isComplete) {
                finalMessage += "\n[System Note: The user has indicated they want to finish this question entirely. Give a final concluding thought for their answer before moving on.]";
            }

            const result = await chat.sendMessage(finalMessage);
            const text = result.response.text();

            return NextResponse.json({ reply: text.trim() });

        } catch (aiError) {
            console.error('Gemini Chat API error:', aiError?.message || aiError);

            const is429 = aiError?.status === 429 || aiError?.message?.includes('429');
            if (is429) markRateLimited();

            return NextResponse.json({
                reply: "I'm having a little trouble understanding you over the connection right now. Could you please repeat your last point or summarize your answer?"
            });
        }

    } catch (error) {
        console.error('Chat error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
