import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const { role, hours, areas } = await request.json();
        const apiKey = process.env.GEMINI_API_KEY;

        if (apiKey && apiKey !== 'your-key-here') {
            try {
                const { GoogleGenerativeAI } = require('@google/generative-ai');
                const genAI = new GoogleGenerativeAI(apiKey);
                const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

                const prompt = `Create a 4-week interview preparation study plan for a ${role} role. 
        The user has ${hours} hours per week available.
        Focus areas: ${areas}.
        
        Return ONLY a raw JSON object (no markdown formatting) with this structure:
        {
          "weeks": [
            {
              "week": 1,
              "focus": "Theme of the week",
              "tasks": ["Task 1", "Task 2", "Task 3"]
            }
          ]
        }`;

                const result = await model.generateContent(prompt);
                let text = result.response.text();

                // Clean up markdown code blocks if present
                text = text.replace(/```json/g, '').replace(/```/g, '').trim();

                const plan = JSON.parse(text);
                return NextResponse.json(plan);
            } catch (err) {
                console.error("AI Gen Error:", err);
                // Fallback below
            }
        }

        // Fallback Mock Data
        return NextResponse.json({
            weeks: [
                {
                    "week": 1,
                    "focus": "Core Fundamentals & Data Structures",
                    "tasks": [
                        "Review generic Big O notation and time complexity",
                        "Solve 5 array/string problems on LeetCode (Easy/Medium)",
                        "Brush up on Hash Maps and standard library functions"
                    ]
                },
                {
                    "week": 2,
                    "focus": "Advanced Algorithms & System Design",
                    "tasks": [
                        "Practice Trees and Graphs traversal algorithms (BFS/DFS)",
                        "Design a URL shortener system (High-level architecture)",
                        "Mock interview focusing on technical communication"
                    ]
                },
                {
                    "week": 3,
                    "focus": "Behavioral & Company Specifics",
                    "tasks": [
                        "Prepare STAR stories for 'Conflict' and 'Leadership'",
                        "Research target company values and recent news",
                        "Practice 2 full-length mock interviews"
                    ]
                },
                {
                    "week": 4,
                    "focus": "Final Polish & Mock Interviews",
                    "tasks": [
                        "Review weak areas identified in mock interviews",
                        "Optimize resume keyworks for the specific role",
                        "Rest and mental preparation"
                    ]
                }
            ]
        });

    } catch (error) {
        return NextResponse.json({ error: 'Failed to generate plan' }, { status: 500 });
    }
}
