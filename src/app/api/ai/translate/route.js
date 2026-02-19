import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const { text, targetLanguage } = await request.json();
        // Shorter log
        console.log(`[Translate API] Request: "${text?.substring(0, 15)}..." -> ${targetLanguage}`);

        if (!text || !targetLanguage) {
            return NextResponse.json({ error: 'Missing text or targetLanguage' }, { status: 400 });
        }

        if (targetLanguage === 'en-US') {
            return NextResponse.json({ translatedText: text });
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.warn('[Translate API] No API Key found. Returning original text.');
            // Return original text as fallback instead of error
            return NextResponse.json({ translatedText: text });
        }

        try {
            const { GoogleGenerativeAI } = require('@google/generative-ai');
            const genAI = new GoogleGenerativeAI(apiKey);
            // Use gemini-1.5-flash which is generally stable
            const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

            const prompt = `Translate the given interview question into ${targetLanguage}.
        Important:
        1. Return ONLY the translated text.
        2. Do NOT include markdown, JSON, or any explanations.
        3. Maintain the professional tone.
        
        Original: "${text}"`;

            const result = await model.generateContent(prompt);
            const responseText = result.response.text();
            const translatedText = responseText.replace(/```/g, '').trim();

            return NextResponse.json({ translatedText });
        } catch (geminiError) {
            console.error('[Translate API] Gemini Error:', geminiError.message);
            // Fallback to original text if Gemini fails
            return NextResponse.json({ translatedText: text });
        }

    } catch (error) {
        console.error('[Translate API] Critical Error:', error);
        // Ultimate fallback: return 200 with empty/original to prevent UI crash
        return NextResponse.json({ translatedText: "Translation unavailable" }, { status: 200 });
    }
}
