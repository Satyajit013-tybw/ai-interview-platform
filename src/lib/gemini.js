// Gemini AI client for interview feedback, coaching, and resume analysis
const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;

// Rate limit tracking — avoid hammering the API when quota is exhausted
let rateLimitedUntil = 0; // timestamp (ms) until which we should skip API calls
const RATE_LIMIT_COOLDOWN_MS = 60 * 1000; // 60-second cooldown after a 429

function getClient() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your-key-here') return null;
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
}

function isRateLimited() {
  return Date.now() < rateLimitedUntil;
}

function markRateLimited(retryAfterSec) {
  const cooldown = retryAfterSec
    ? retryAfterSec * 1000
    : RATE_LIMIT_COOLDOWN_MS;
  rateLimitedUntil = Date.now() + cooldown;
  console.warn(`Gemini API rate-limited. Cooling down for ${cooldown / 1000}s. Using fallback responses.`);
}

/**
 * Call Gemini with retry + exponential backoff.
 * Returns the text response on success, or null on failure (caller should fallback).
 */
async function callGemini(prompt, { maxRetries = 2, initialDelayMs = 2000 } = {}) {
  const client = getClient();
  if (!client) return null;

  // Skip if we already know we're rate-limited
  if (isRateLimited()) {
    console.log('Gemini API in cooldown — using fallback response.');
    return null;
  }

  const model = client.getGenerativeModel({ model: 'gemini-2.0-flash' });
  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      lastError = error;

      // Check if it's a rate limit (429) error
      const is429 =
        error?.status === 429 ||
        error?.message?.includes('429') ||
        error?.message?.includes('Too Many Requests') ||
        error?.message?.includes('quota');

      if (is429) {
        // Extract retry delay if present
        const retryMatch = error?.message?.match(/retry in ([\d.]+)s/i);
        const retryAfterSec = retryMatch ? parseFloat(retryMatch[1]) : null;

        // If quota limit is 0, the free tier is completely exhausted — no point retrying
        if (error?.message?.includes('limit: 0')) {
          markRateLimited(300); // 5-minute cooldown for exhausted quota
          return null;
        }

        if (attempt < maxRetries) {
          const delay = retryAfterSec
            ? retryAfterSec * 1000
            : initialDelayMs * Math.pow(2, attempt);
          console.log(`Gemini 429 — retrying in ${delay / 1000}s (attempt ${attempt + 1}/${maxRetries})...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }

        // All retries exhausted
        markRateLimited(retryAfterSec);
        return null;
      }

      // Non-429 error — don't retry
      console.error('Gemini API error (non-retryable):', error?.message || error);
      return null;
    }
  }

  console.error('Gemini API max retries reached:', lastError?.message || lastError);
  return null;
}

// ---- Exported Functions ----

export async function evaluateAnswer(question, answer, category = 'General') {
  const prompt = `You are an expert interview coach. Evaluate this interview answer.

Question: "${question}"
Category: ${category}
Candidate's Answer: "${answer}"

Provide a JSON response with this exact structure:
{
  "overallScore": <number 0-100>,
  "contentRelevance": <number 0-100>,
  "communicationClarity": <number 0-100>,
  "starMethodScore": <number 0-100>,
  "starBreakdown": {
    "situation": "<feedback>",
    "task": "<feedback>",
    "action": "<feedback>",
    "result": "<feedback>"
  },
  "strengths": ["<strength1>", "<strength2>"],
  "improvements": ["<improvement1>", "<improvement2>"],
  "idealAnswer": "<brief ideal answer outline>",
  "tips": ["<tip1>", "<tip2>"]
}

Be constructive and specific. Only return valid JSON.`;

  const text = await callGemini(prompt);
  if (text) {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (parseErr) {
      console.error('Failed to parse Gemini evaluation response:', parseErr.message);
    }
  }
  return getMockFeedback(question, answer);
}

export async function coachChat(messages, userContext = {}) {
  const conversationHistory = messages.map(m => `${m.role === 'user' ? 'User' : 'Coach'}: ${m.content}`).join('\n');

  const prompt = `You are an expert AI interview coach. You are friendly, supportive, and practical.

User Context:
- Target Role: ${userContext.targetRole || 'Not specified'}
- Experience: ${userContext.experienceLevel || 'Not specified'}
- Average Score: ${userContext.avgScore || 'N/A'}
- Total Sessions: ${userContext.totalSessions || 0}

Conversation:
${conversationHistory}

Provide a helpful, concise coaching response. Be conversational and encouraging. Give specific, actionable advice.`;

  const text = await callGemini(prompt);
  if (text) return text;
  return getMockCoachResponse(messages);
}

export async function analyzeResume(resumeText) {
  const prompt = `Analyze this resume and generate personalized interview questions.

Resume:
${resumeText}

Provide a JSON response:
{
  "extractedSkills": ["<skill1>", "<skill2>", ...],
  "experience": ["<experience summary 1>", ...],
  "strengths": ["<strength1>", ...],
  "gaps": ["<gap1>", ...],
  "personalizedQuestions": [
    { "question": "<q1>", "type": "<Behavioral|Technical|Situational>", "basedOn": "<what it's based on>" },
    ...
  ],
  "overallAssessment": "<brief assessment>"
}

Generate at least 10 personalized questions. Only return valid JSON.`;

  const text = await callGemini(prompt);
  if (text) {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (parseErr) {
      console.error('Failed to parse Gemini resume response:', parseErr.message);
    }
  }
  return getMockResumeAnalysis();
}

// ---- Mock responses when API key not available or quota exhausted ----
function getMockFeedback(question, answer) {
  const score = Math.floor(Math.random() * 25) + 60;
  return {
    overallScore: score,
    contentRelevance: score + Math.floor(Math.random() * 10) - 5,
    communicationClarity: score + Math.floor(Math.random() * 10) - 5,
    starMethodScore: score - Math.floor(Math.random() * 10),
    starBreakdown: {
      situation: 'You provided some context but could be more specific about the circumstances.',
      task: 'The task description was clear. Good job defining your responsibility.',
      action: 'Your actions were described well. Consider adding more detail about your decision-making process.',
      result: 'Include quantifiable results to make your impact more concrete.',
    },
    strengths: [
      'Good structure in your response',
      'Relevant example chosen for the question',
    ],
    improvements: [
      'Add more specific metrics and outcomes',
      'Connect your answer back to the role you are applying for',
    ],
    idealAnswer: 'An ideal answer would include a specific situation with context, clearly defined task, detailed actions with reasoning, and measurable results that demonstrate impact.',
    tips: [
      'Practice the STAR method for behavioral questions',
      'Keep answers between 2-3 minutes',
    ],
  };
}

function getMockCoachResponse(messages) {
  const lastMessage = messages[messages.length - 1]?.content || '';
  const responses = [
    "Great question! For interview preparation, I'd recommend focusing on your STAR method stories. Have 5-7 strong examples ready that you can adapt to different questions. Each should highlight different skills like leadership, problem-solving, and teamwork.",
    "That's a common challenge! Here's what works: practice your answers out loud, not just in your head. Record yourself and listen back. You'll notice filler words and pacing issues that you can then work on correcting.",
    "Based on your practice history, I'd suggest focusing more on technical questions. Your behavioral scores are strong at 78%, but technical could use improvement at 68%. Try doing 2-3 technical questions per session.",
    "The key to salary negotiation is research. Know the market range for your role and location. When asked, give a range based on data, and express your flexibility. Focus on the total compensation package, not just base salary.",
    "For your next interview session, try this warm-up routine: 1) Review 3 of your best STAR stories, 2) Practice your elevator pitch, 3) Do some power poses for confidence, 4) Review the job description one more time.",
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}

function getMockResumeAnalysis() {
  return {
    extractedSkills: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'AWS', 'Git', 'Agile', 'REST APIs', 'TypeScript'],
    experience: [
      'Software Engineer at Tech Corp (2023-2025) - Full-stack development',
      'Junior Developer at StartupXYZ (2021-2023) - Frontend development',
      'CS Degree from University (2017-2021)',
    ],
    strengths: ['Strong frontend skills', 'Full-stack experience', 'Agile methodology', 'Cloud deployment experience'],
    gaps: ['Limited leadership experience mentioned', 'No system design examples', 'Could highlight quantifiable impact more'],
    personalizedQuestions: [
      { question: 'Tell me about your experience building full-stack applications at Tech Corp. What was the most challenging feature?', type: 'Technical', basedOn: 'Work experience' },
      { question: 'How did you transition from frontend to full-stack? What motivated that growth?', type: 'Behavioral', basedOn: 'Career progression' },
      { question: 'Describe a time you had to optimize React performance in production.', type: 'Technical', basedOn: 'React skill' },
      { question: 'How have you used AWS in your projects? Walk me through your deployment pipeline.', type: 'Technical', basedOn: 'AWS skill' },
      { question: "Tell me about an Agile sprint where things didn't go as planned. How did you adapt?", type: 'Situational', basedOn: 'Agile experience' },
      { question: 'What was your biggest contribution at StartupXYZ? How did it impact the business?', type: 'Behavioral', basedOn: 'Startup experience' },
      { question: 'How would you design a system for real-time data processing at scale?', type: 'Technical', basedOn: 'Gap in system design' },
      { question: 'Describe a leadership moment in your career, even if informal.', type: 'Behavioral', basedOn: 'Leadership gap' },
      { question: 'If you joined a new team with a large legacy codebase, how would you approach understanding and improving it?', type: 'Situational', basedOn: 'General' },
      { question: 'How do you stay current with web development trends and technologies?', type: 'HR', basedOn: 'Career growth' },
    ],
    overallAssessment: 'Strong technical background with solid full-stack experience. Resume would benefit from more quantifiable achievements and leadership examples. Good candidate for mid-level software engineering roles.',
  };
}
