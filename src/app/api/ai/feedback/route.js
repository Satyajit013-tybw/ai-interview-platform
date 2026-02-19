import { NextResponse } from 'next/server';

// Simple in-memory rate limit tracking
let rateLimitedUntil = 0;
const COOLDOWN_MS = 60_000;

function isRateLimited() {
  return Date.now() < rateLimitedUntil;
}

function markRateLimited(retrySec) {
  const cooldown = retrySec ? retrySec * 1000 : COOLDOWN_MS;
  rateLimitedUntil = Date.now() + cooldown;
  console.warn(`Feedback API: Gemini rate-limited, cooling down ${cooldown / 1000}s.`);
}

async function callGeminiWithRetry(model, prompt, maxRetries = 2) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (err) {
      const is429 = err?.status === 429 || err?.message?.includes('429') || err?.message?.includes('quota');
      if (is429) {
        const retryMatch = err?.message?.match(/retry in ([\d.]+)s/i);
        const retrySec = retryMatch ? parseFloat(retryMatch[1]) : null;

        if (err?.message?.includes('limit: 0')) {
          markRateLimited(300);
          return null;
        }

        if (attempt < maxRetries) {
          const delay = retrySec ? retrySec * 1000 : 3000 * Math.pow(2, attempt);
          console.log(`Feedback API: 429 — retrying in ${delay / 1000}s (${attempt + 1}/${maxRetries})...`);
          await new Promise(r => setTimeout(r, delay));
          continue;
        }
        markRateLimited(retrySec);
        return null;
      }
      console.error('Feedback API Gemini error:', err?.message || err);
      return null;
    }
  }
  return null;
}

export async function POST(request) {
  try {
    const { question, answer, category, language = 'en-US', careerTrack = 'General', confidenceMode = false } = await request.json();

    // Try Gemini API first
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'your-key-here' && !isRateLimited()) {
      try {
        const { GoogleGenerativeAI } = require('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        let systemPrompt = `You are an expert interview coach specializing in ${careerTrack} interviews.`;
        if (confidenceMode) {
          systemPrompt = `You are a supportive and encouraging interview coach. Your goal is to build the candidate's confidence. Be gentle with criticism, focus heavily on strengths, and frame every improvement as a "growth opportunity". Use positive, uplifting language.`;
        }

        const prompt = `${systemPrompt} Evaluate this interview answer and respond ONLY with valid JSON (no markdown, no code fences).

Language Context: ${language}
Career Track: ${careerTrack}
Question (${category}): "${question}"
Answer: "${answer}"

Instructions:
1. Evaluate the answer based on the Question and Category.
2. Provide feedback in the target language (${language}).
3. If the answer is in a mix of languages (e.g., Hinglish), adapt your feedback style to be natural for that region (e.g., professional Hinglish or English).
4. Identify strengths and areas for improvement.

Respond with this JSON structure:
{
  "overallScore": <number 0-100>,
  "contentRelevance": <number 0-100>,
  "communicationClarity": <number 0-100>,
  "starMethodScore": <number 0-100>,
  "strengths": ["strength1 (in ${language})", "strength2 (in ${language})"],
  "improvements": ["improvement1 (in ${language})", "improvement2 (in ${language})"],
  "tips": ["tip1 (in ${language})", "tip2 (in ${language})"]
}`;

        const text = await callGeminiWithRetry(model, prompt);
        if (text) {
          const jsonStr = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
          const feedback = JSON.parse(jsonStr);
          return NextResponse.json(feedback);
        }
        // Fell through — use fallback below
      } catch (aiError) {
        console.error('Gemini API error:', aiError?.message || aiError);
      }
    }

    // Fallback mock response
    const wordCount = answer.split(' ').length;
    const hasSpecifics = /\d+|percent|%|increased|decreased|led|managed|built/i.test(answer);
    const hasStarElements = /situation|task|action|result|challenge|responsible|did|outcome/i.test(answer);

    const baseScore = Math.min(95, Math.max(40, wordCount * 1.5 + (hasSpecifics ? 15 : 0) + (hasStarElements ? 15 : 0)));

    return NextResponse.json({
      overallScore: Math.round(baseScore),
      contentRelevance: Math.round(baseScore + (Math.random() * 10 - 5)),
      communicationClarity: Math.round(baseScore + (Math.random() * 10 - 5)),
      starMethodScore: Math.round(hasStarElements ? baseScore + 5 : baseScore - 15),
      strengths: [
        wordCount > 50 ? 'Good level of detail in your response' : 'Concise answer',
        hasSpecifics ? 'Good use of specific metrics and examples' : 'Clear communication style',
        hasStarElements ? 'Good use of STAR method structure' : 'Relevant topic coverage',
      ],
      improvements: [
        !hasSpecifics ? 'Add specific metrics and quantifiable results' : 'Consider adding more context',
        !hasStarElements ? 'Structure your answer using the STAR method' : 'Expand on the results/impact',
        wordCount < 30 ? 'Provide more detail to fully answer the question' : 'Consider tightening your answer for clarity',
      ],
      tips: [
        'Practice this type of question 2-3 more times',
        'Record yourself answering to improve delivery',
        category === 'Behavioral' ? 'Always use specific examples from your experience' : 'Demonstrate deep technical understanding',
      ],
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to analyze answer' }, { status: 500 });
  }
}
