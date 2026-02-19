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
  console.warn(`Coach API: Gemini rate-limited, cooling down ${cooldown / 1000}s.`);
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

        // Quota fully exhausted (limit: 0) — skip retries
        if (err?.message?.includes('limit: 0')) {
          markRateLimited(300);
          return null;
        }

        if (attempt < maxRetries) {
          const delay = retrySec ? retrySec * 1000 : 3000 * Math.pow(2, attempt);
          console.log(`Coach API: 429 — retrying in ${delay / 1000}s (${attempt + 1}/${maxRetries})...`);
          await new Promise(r => setTimeout(r, delay));
          continue;
        }
        markRateLimited(retrySec);
        return null;
      }
      // Non-retryable error
      console.error('Coach API Gemini error:', err?.message || err);
      return null;
    }
  }
  return null;
}

export async function POST(request) {
  try {
    const { message, history } = await request.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'your-key-here' && !isRateLimited()) {
      try {
        const { GoogleGenerativeAI } = require('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const chatHistory = (history || []).map(m => `${m.role === 'user' ? 'User' : 'Coach'}: ${m.content}`).join('\n');
        const prompt = `You are an expert, empathetic interview coach named "Coach". Your goal is to help the user ace their job interviews.
        
        Guidelines:
        - Be supportive, knowledgeable, and specific.
        - Act like a mentor, not a robot or a search engine.
        - Keep responses concise (2-3 paragraphs max) and actionable.
        - Use markdown formatting for clarity (bolding key terms, bullet points).
        - If the user says "hello" or greets you, welcome them warmly and ask how you can help with their interview prep today.
        - Do NOT just list generic advice unless specifically asked.
        - Tailor your response to the user's specific question or input.

Conversation so far:
${chatHistory}

User: ${message}

Respond as the interview coach:`;

        const aiText = await callGeminiWithRetry(model, prompt);
        if (aiText) {
          return NextResponse.json({ response: aiText });
        }
        // Fell through — use fallback below
      } catch (aiError) {
        console.error('Gemini AI error:', aiError?.message || aiError);
      }
    }

    // Fallback responses (used when API is unavailable or rate-limited)
    const lowerMsg = message.toLowerCase();
    let response;

    if (lowerMsg.includes('hello') || lowerMsg.includes('hi ') || lowerMsg === 'hi' || lowerMsg.includes('hey')) {
      response = `Hi there! 👋 I'm your AI Interview Coach. I'm here to help you practice, refine your answers, and boost your confidence.\n\nWhat are you working on today? We can:\n• Practice behavioral questions\n• Refine your "Tell me about yourself" pitch\n• Discuss salary negotiation strategies\n\nJust let me know where to start!`;
    } else if (lowerMsg.includes('star') || lowerMsg.includes('behavioral')) {
      response = `Great question about behavioral interviews! Here's my guidance:\n\n**The STAR Method is your best friend:**\n\n1. **Situation** - Set the context (15-20% of your answer)\n2. **Task** - Describe your responsibility (10-15%)\n3. **Action** - Detail what YOU did specifically (50-60%)\n4. **Result** - Share measurable outcomes (15-20%)\n\n**Pro Tips:**\n• Always use "I" not "we" to show your individual contribution\n• Include specific numbers and metrics\n• Prepare 5-8 stories that cover different competencies\n• Practice out loud until the story flows naturally\n\nWould you like to practice a behavioral question now?`;
    } else if (lowerMsg.includes('salary') || lowerMsg.includes('negotiat')) {
      response = `Salary negotiation is crucial! Here's my framework:\n\n**Before the Conversation:**\n• Research market rates on Glassdoor, Levels.fyi, Payscale\n• Know your walk-away number and ideal number\n• Get competing offers if possible\n\n**During Negotiation:**\n• Let them make the first offer\n• Express enthusiasm before negotiating\n• Use data: "Based on market research, the range for this role is..."\n• Negotiate total compensation, not just base salary\n\n**Key Phrases:**\n• "I'm very excited about this role. Based on my research and experience, I was expecting a range of X to Y."\n• "Is there flexibility in the compensation package?"\n\nWant me to help you practice this conversation?`;
    } else if (lowerMsg.includes('tell me about yourself') || lowerMsg.includes('introduce')) {
      response = `"Tell me about yourself" is often the first question. Here's my proven formula:\n\n**The Present-Past-Future Framework:**\n\n1. **Present** (1-2 sentences): Your current role and key achievement\n2. **Past** (2-3 sentences): Relevant experience that led you here\n3. **Future** (1-2 sentences): Why this role excites you\n\n**Example structure:**\n"Currently, I'm a [role] at [company], where I [key achievement]. Before that, I [relevant past experience]. I'm excited about this role because [connection to the opportunity]."\n\n**Keep it to 60-90 seconds!**\n\nWant me to help you craft your personal pitch?`;
    } else {
      response = `That's a great topic! To give you the best advice, could you be a bit more specific?\n\nFor example, you can ask me:\n• "Give me a mock interview question about teamwork"\n• "How do I answer 'What is your greatest weakness?'"\n• "Tips for a system design interview"\n\nI'm ready when you are!`;
    }

    return NextResponse.json({ response });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get response' }, { status: 500 });
  }
}
