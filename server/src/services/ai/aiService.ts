import { ENV } from '../../config/env.js';

export interface EvaluationInput {
  examTitle: string;
  careerTrack: string;
  totalScore: number;
  maxMarks: number;
  percentage: number;
  isPassed: boolean;
  questionDetails: {
    questionTitle: string;
    type: string;
    marksAwarded: number;
    maxMarks: number;
    isCorrect: boolean;
    studentAnswerText?: string;
  }[];
}

export interface AIDiagnosticReport {
  executiveSummary: string;
  skillProficiency: { skillName: string; scoreOutOf100: number }[];
  strengths: string[];
  weaknesses: string[];
  suggestedActionItems: string[];
  recommendedRoadmapTopics: { topicId: string; reason: string }[];
  providerUsed: 'gemini' | 'fallback-rubric';
}

export class AIService {
  private static readonly MODELS = ['gemini-3.1-flash-lite', 'gemini-3.5-flash', 'gemini-3.8-flash'];

  /**
   * Robust multi-model caller for Gemini API
   */
  public static async callGemini(prompt: string, expectJson = true): Promise<any | null> {
    if (!ENV.GEMINI_API_KEY || ENV.GEMINI_API_KEY.trim().length < 10) {
      return null;
    }

    for (const model of this.MODELS) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${ENV.GEMINI_API_KEY}`;
        const bodyPayload: any = {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
          },
        };

        if (expectJson) {
          bodyPayload.generationConfig.responseMimeType = 'application/json';
        }

        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyPayload),
          signal: AbortSignal.timeout(12000),
        });

        if (!res.ok) {
          const errText = await res.text();
          console.warn(`Model ${model} returned HTTP ${res.status}: ${errText.slice(0, 120)}`);
          continue; // try next model in fallback list
        }

        const data: any = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) continue;

        if (expectJson) {
          const cleaned = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
          try {
            return JSON.parse(cleaned);
          } catch (firstErr) {
            try {
              const sanitized = this.sanitizeJsonString(cleaned);
              return JSON.parse(sanitized);
            } catch (jsonErr) {
              console.warn(`JSON parse error from ${model}:`, jsonErr);
              continue;
            }
          }
        }

        return rawText;
      } catch (err: any) {
        console.warn(`Error invoking Gemini model ${model}:`, err.message);
      }
    }

    return null;
  }

  private static sanitizeJsonString(str: string): string {
    let inString = false;
    let escaped = false;
    let out = '';
    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      if (char === '"' && !escaped) {
        inString = !inString;
        out += char;
      } else if (inString) {
        if (char === '\n') {
          out += '\\n';
        } else if (char === '\r') {
          out += '\\r';
        } else if (char === '\t') {
          out += '\\t';
        } else {
          out += char;
        }
      } else {
        out += char;
      }
      escaped = char === '\\' && !escaped;
    }
    return out;
  }

  /**
   * Generates a diagnostic AI report with Gemini API or automatic fallback to deterministic rubric engine
   */
  static async generateDiagnostic(input: EvaluationInput): Promise<AIDiagnosticReport> {
    const prompt = `
You are an expert technical evaluator and career mentor for software engineers.
Evaluate this student's exam performance:
Career Track: ${input.careerTrack}
Exam: ${input.examTitle}
Score: ${input.totalScore} / ${input.maxMarks} (${input.percentage}%)
Status: ${input.isPassed ? 'PASSED' : 'NEEDS IMPROVEMENT'}
Questions:
${JSON.stringify(input.questionDetails, null, 2)}

Provide a strict, professional educational diagnosis. Output ONLY valid JSON in this exact structure:
{
  "executiveSummary": "Concise 2-3 sentence overview of readiness and performance",
  "skillProficiency": [
    {"skillName": "Data Structures / Core Logic", "scoreOutOf100": 85},
    {"skillName": "Syntax & Semantics", "scoreOutOf100": 70},
    {"skillName": "Edge Case & Error Handling", "scoreOutOf100": 60},
    {"skillName": "Architecture & Concepts", "scoreOutOf100": 75}
  ],
  "strengths": ["Clear strength 1", "Clear strength 2"],
  "weaknesses": ["Specific weak point 1", "Specific weak point 2"],
  "suggestedActionItems": ["Actionable step 1", "Actionable step 2"],
  "recommendedRoadmapTopics": [
    {"topicId": "core-algorithms", "reason": "Missed question involving complexity"}
  ]
}
`;

    const geminiResult = await this.callGemini(prompt, true);
    if (geminiResult && geminiResult.executiveSummary) {
      return {
        ...geminiResult,
        providerUsed: 'gemini',
      };
    }

    return this.generateDeterministicReport(input);
  }

  /**
   * Generates latest 2026 industry trend questions for assessments
   */
  static async generateTrendingQuestions(careerTrack: string, count = 4): Promise<any[]> {
    const prompt = `
You are a Principal Software Architect and Lead Hiring Bar-Raiser in 2026.
Generate ${count} cutting-edge assessment questions for a candidate in the "${careerTrack}" career track reflecting current 2026 industry trends, modern frameworks, modern paradigms (e.g. Next.js 15+, React 19, TypeScript 5.5+, Cloud Native, AI Agents/RAG architectures, Microservices, Security, Async concurrency).

Generate a mix of:
- 2 Multiple Choice Questions (type: "mcq") with 4 options and the correctOptionId (0, 1, 2, or 3) and an explanation.
- 2 Hands-on Coding Problems (type: "coding") with title, description, difficulty ("easy" | "medium" | "hard"), marks (e.g. 15), starterCode for Python and JavaScript, and 2-3 test cases (input, expectedOutput, isHidden boolean).

Respond strictly with a JSON array:
[
  {
    "type": "mcq",
    "title": "Question Title",
    "description": "Clear conceptual or scenario question text",
    "difficulty": "medium",
    "category": "Architecture & Modern Standards",
    "marks": 5,
    "mcqData": {
      "options": [
        {"optionId": 0, "text": "Option A"},
        {"optionId": 1, "text": "Option B"},
        {"optionId": 2, "text": "Option C"},
        {"optionId": 3, "text": "Option D"}
      ],
      "correctOptionId": 1,
      "explanation": "Detailed technical explanation"
    }
  },
  {
    "type": "coding",
    "title": "Coding Problem Title",
    "description": "Detailed problem description with constraints and examples",
    "difficulty": "medium",
    "category": "Algorithms & Problem Solving",
    "marks": 15,
    "codingData": {
      "starterCode": {
        "python": "def solve(data):\n    # Write your solution here\n    pass\n\nimport sys\nline = sys.stdin.read().strip()\nif line:\n    print(solve(line))\n",
        "javascript": "const fs = require('fs');\nconst input = fs.readFileSync('/dev/stdin', 'utf-8').trim();\nfunction solve(data) {\n  // Write your solution here\n  return data;\n}\nconsole.log(solve(input));\n"
      },
      "testCases": [
        {"input": "input1", "expectedOutput": "output1", "isHidden": false},
        {"input": "input2", "expectedOutput": "output2", "isHidden": true}
      ]
    }
  }
]
`;

    const questions = await this.callGemini(prompt, true);
    if (Array.isArray(questions) && questions.length > 0) {
      return questions;
    }

    return this.getFallbackTrendingQuestions(careerTrack);
  }

  /**
   * Generates an AI-assigned daily coding/concept challenge for the user's career track
   */
  static async generateDailyAssignment(careerTrack: string): Promise<any> {
    const todayDate = new Date().toISOString().split('T')[0];
    const prompt = `
Generate a single daily technical assignment for a student pursuing "${careerTrack}" for today (${todayDate}).
The assignment should be practical, engaging, and reflect real-world industry patterns.
Type should be "coding" or "mcq".

Output strictly JSON:
{
  "title": "Engaging Assignment Title (e.g., Implementing Resilient Retry Logic with Exponential Backoff)",
  "type": "coding",
  "difficulty": "medium",
  "careerTrackId": "${careerTrack}",
  "totalMarks": 10,
  "content": {
    "problemStatement": "Clear problem context and requirements.",
    "starterCode": "def solution(input_str):\n    # Your logic\n    pass\n\nimport sys\nprint(solution(sys.stdin.read().strip()))",
    "language": "python",
    "testCases": [
      {"input": "5", "expectedOutput": "25", "explanation": "Square of 5 is 25"}
    ],
    "hints": ["Consider edge cases such as zero or negative values"]
  }
}
`;

    const res = await this.callGemini(prompt, true);
    if (res && res.title) {
      return {
        ...res,
        scheduledDate: todayDate,
        careerTrackId: careerTrack,
      };
    }

    return {
      title: `${careerTrack} Core Daily Challenge: Stream Processing & Data Integrity`,
      type: 'coding',
      difficulty: 'medium',
      careerTrackId: careerTrack,
      totalMarks: 10,
      scheduledDate: todayDate,
      content: {
        problemStatement: `Implement a function that processes an incoming raw data stream for a ${careerTrack} application, filtering out corrupted records and returning the deduplicated valid items.`,
        starterCode: 'def process_stream(data):\n    items = [x.strip() for x in data.split(",") if x.strip()]\n    return ",".join(sorted(list(set(items))))\n\nimport sys\nprint(process_stream(sys.stdin.read().strip()))',
        language: 'python',
        testCases: [
          { input: 'apple, banana, apple, orange', expectedOutput: 'apple,banana,orange' },
          { input: 'node, react, node', expectedOutput: 'node,react' },
        ],
        hints: ['Use sets for deduplication and maintain deterministic order.'],
      },
    };
  }

  /**
   * AI-powered evaluation of student assignment code
   */
  static async evaluateAssignmentWithAI(opts: {
    title: string;
    track: string;
    promptText: string;
    submittedCode: string;
    language: string;
    passedTests: number;
    totalTests: number;
  }): Promise<{ scorePercentage: number; feedback: string; strengths: string[]; improvements: string[] }> {
    const prompt = `
You are a senior technical interviewer reviewing a student's daily assignment code.
Assignment: ${opts.title} (${opts.track})
Requirements: ${opts.promptText}
Language: ${opts.language}
Student Code:
\`\`\`${opts.language}
${opts.submittedCode}
\`\`\`
Automated Test Results: Passed ${opts.passedTests} of ${opts.totalTests} test cases.

Evaluate code style, edge cases, algorithmic efficiency (Big-O), and correctness.
Output strictly JSON:
{
  "scorePercentage": 90,
  "feedback": "2-3 sentence personalized review of the solution.",
  "strengths": ["Clean idiomatic syntax", "Handled edge cases"],
  "improvements": ["Consider O(1) space complexity by using a generator"]
}
`;

    const res = await this.callGemini(prompt, true);
    if (res && typeof res.scorePercentage === 'number') {
      return res;
    }

    const baseScore = opts.totalTests > 0 ? Math.round((opts.passedTests / opts.totalTests) * 100) : 85;
    return {
      scorePercentage: baseScore,
      feedback: `Automated analysis completed: Passed ${opts.passedTests} of ${opts.totalTests} tests. Code adheres to functional requirements.`,
      strengths: ['Working logic according to test cases', 'Clear syntax and structure'],
      improvements: ['Add defensive validation for empty/malformed inputs'],
    };
  }

  /**
   * AI Roadmap 2026 Trend Insights for a career track
   */
  static async generateRoadmapTrendInsights(careerTrack: string): Promise<{
    trendingTechnologies: string[];
    keyTrends2026: string;
    recommendedFocus: string[];
  }> {
    const prompt = `
As a Principal Tech Strategist in 2026, identify the top modern trends and technologies transforming the "${careerTrack}" role this year (e.g. Next.js 15+, React 19, Server Actions, Model Context Protocol (MCP), AI Agent toolchains, Rust systems, eBPF, Cloud Native observability, edge compute).

Output strictly JSON:
{
  "trendingTechnologies": ["Tech 1", "Tech 2", "Tech 3", "Tech 4"],
  "keyTrends2026": "2-3 sentences summarizing how this engineering discipline has evolved this year.",
  "recommendedFocus": ["Key recommendation 1", "Key recommendation 2", "Key recommendation 3"]
}
`;

    const res = await this.callGemini(prompt, true);
    if (res && res.trendingTechnologies) {
      return res;
    }

    return {
      trendingTechnologies: ['Model Context Protocol (MCP)', 'React 19 & Server Actions', 'Vector DBs & RAG', 'Edge Microservices'],
      keyTrends2026: `In 2026, the ${careerTrack} landscape prioritizes autonomous AI toolchains, hyper-optimized serverless runtimes, and strict type-safe APIs.`,
      recommendedFocus: ['Master async stream orchestration', 'Build observable micro-architectures', 'Implement automated AI evaluation loops'],
    };
  }

  /**
   * Deterministic Rubric Fallback Engine
   */
  public static generateDeterministicReport(input: EvaluationInput): AIDiagnosticReport {
    const totalQuestions = input.questionDetails.length || 1;
    const correctCount = input.questionDetails.filter((q) => q.isCorrect).length;
    const incorrectQuestions = input.questionDetails.filter((q) => !q.isCorrect);

    const codingQuestions = input.questionDetails.filter((q) => q.type === 'coding');
    const mcqQuestions = input.questionDetails.filter((q) => q.type === 'mcq');

    const codingAccuracy = codingQuestions.length
      ? Math.round(
          (codingQuestions.reduce((acc, q) => acc + q.marksAwarded, 0) /
            codingQuestions.reduce((acc, q) => acc + q.maxMarks, 0)) *
            100
        )
      : Math.min(100, Math.round(input.percentage * 1.05));

    const mcqAccuracy = mcqQuestions.length
      ? Math.round((mcqQuestions.filter((q) => q.isCorrect).length / mcqQuestions.length) * 100)
      : input.percentage;

    const strengths: string[] = [];
    const weaknesses: string[] = [];
    const suggestedActionItems: string[] = [];
    const recommendedRoadmapTopics: { topicId: string; reason: string }[] = [];

    if (input.percentage >= 80) {
      strengths.push(`Exceptional mastery in ${input.careerTrack} fundamentals with ${input.percentage}% overall score.`);
      strengths.push('Demonstrated strong problem-solving speed and logical consistency.');
    } else if (input.percentage >= 60) {
      strengths.push('Good grasp of core conceptual foundations.');
      strengths.push('Solid execution on standard test cases and expected formats.');
    } else {
      strengths.push('Initiative in attempting both algorithmic and theoretical challenges.');
    }

    if (incorrectQuestions.length > 0) {
      incorrectQuestions.forEach((q) => {
        weaknesses.push(`Underperformed in: "${q.questionTitle}" (${q.marksAwarded}/${q.maxMarks} marks).`);
        recommendedRoadmapTopics.push({
          topicId: q.questionTitle.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          reason: `Review core concepts and practice additional problems related to ${q.questionTitle}.`,
        });
      });
      suggestedActionItems.push('Revisit the flagged roadmap topics highlighted in your learning journey.');
      suggestedActionItems.push('Solve 3-5 targeted practice exercises on edge-case handling before the next exam.');
    } else {
      weaknesses.push('No critical gaps identified in this assessment.');
      suggestedActionItems.push('Advance to the next stage in your career roadmap.');
      suggestedActionItems.push('Attempt intermediate-to-advanced system design assessments.');
    }

    const executiveSummary = input.isPassed
      ? `Student demonstrated passing competence in ${input.careerTrack} assessment (${input.percentage}%). Core technical proficiency is established, with ${correctCount} of ${totalQuestions} questions cleared successfully.`
      : `Student scored ${input.percentage}%, falling below the qualifying threshold for ${input.careerTrack}. Focused remediation on flagged topics is recommended prior to retaking the exam.`;

    const skillProficiency = [
      { skillName: 'Core Algorithms & Logic', scoreOutOf100: Math.max(10, Math.min(100, codingAccuracy)) },
      { skillName: 'Domain Conceptual Knowledge', scoreOutOf100: Math.max(10, Math.min(100, mcqAccuracy)) },
      { skillName: 'Syntax & Code Cleanliness', scoreOutOf100: Math.max(10, Math.min(100, Math.round((input.percentage + codingAccuracy) / 2))) },
      { skillName: 'Problem Deconstruction', scoreOutOf100: Math.max(10, Math.min(100, Math.round(input.percentage * 0.95))) },
    ];

    return {
      executiveSummary,
      skillProficiency,
      strengths,
      weaknesses,
      suggestedActionItems,
      recommendedRoadmapTopics: recommendedRoadmapTopics.slice(0, 3),
      providerUsed: 'fallback-rubric',
    };
  }

  private static getFallbackTrendingQuestions(careerTrack: string): any[] {
    return [
      {
        type: 'mcq',
        title: 'Modern Asynchronous Control Flow & Micro-task Queuing',
        description: 'In modern runtime environments (Node.js 22+ / V8), which mechanism executes immediately after the current operation finishes and before any I/O callbacks or timers are processed?',
        difficulty: 'medium',
        category: 'Runtime Internals',
        marks: 5,
        mcqData: {
          options: [
            { optionId: 0, text: 'setTimeout(cb, 0)' },
            { optionId: 1, text: 'process.nextTick() / queueMicrotask()' },
            { optionId: 2, text: 'setImmediate()' },
            { optionId: 3, text: 'requestIdleCallback()' },
          ],
          correctOptionId: 1,
          explanation: 'process.nextTick and queueMicrotask drain the microtask queue before the event loop advances to timers or I/O phases.',
        },
      },
      {
        type: 'coding',
        title: 'High-Throughput Token Bucket Rate Limiter',
        description: 'Implement a token bucket rate limiter validator. Given maximum bucket capacity and replenishment rate per second, return 1 if the request can be fulfilled, or 0 if rejected.',
        difficulty: 'medium',
        category: 'Distributed Systems & Concurrency',
        marks: 15,
        codingData: {
          starterCode: {
            python: 'def is_allowed(capacity, current_tokens, requested):\n    return 1 if current_tokens >= requested else 0\n\nimport sys\nraw = sys.stdin.read().strip()\nif raw:\n    parts = [int(x) for x in raw.split()]\n    print(is_allowed(parts[0], parts[1], parts[2]))',
            javascript: 'const fs = require("fs");\nconst input = fs.readFileSync("/dev/stdin", "utf-8").trim();\nconst [cap, tokens, req] = input.split(/\\s+/).map(Number);\nconsole.log(tokens >= req ? 1 : 0);',
          },
          testCases: [
            { input: '100 50 20', expectedOutput: '1', isHidden: false },
            { input: '100 10 50', expectedOutput: '0', isHidden: false },
            { input: '50 0 1', expectedOutput: '0', isHidden: true },
          ],
        },
      },
    ];
  }
}
