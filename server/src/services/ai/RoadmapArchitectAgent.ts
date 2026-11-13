import { AIService } from './aiService.js';

export interface ArchitectInput {
  career_path: string;
  skill_level: string;
  requested_topics?: string[];
  existing_modules?: string[];
  questions_per_module?: number;
}

export interface ArchitectOutput {
  topic_validation: {
    is_aligned: boolean;
    reasoning: string;
    adjusted_topics: string[];
  };
  modules: {
    order_index: number;
    title: string;
    description: string;
    subtopics: string[];
    assessment: {
      duration_minutes: number;
      passing_percentage: number;
      questions: {
        type: 'MCQ_SINGLE' | 'MCQ_MULTI' | 'CODING';
        prompt: string;
        options?: string[];
        correct_answer?: string | string[];
        starter_code?: { python?: string; cpp?: string; javascript?: string };
        test_cases?: { input: string; expected_output: string; is_hidden: boolean }[];
      }[];
    };
  }[];
}

export class RoadmapArchitectAgent {
  public static readonly AGENT_NAME = 'RoadmapArchitectAgent';
  public static readonly ROLE = 'Curriculum Designer & Exam Setter';
  public static readonly SYSTEM_PROMPT =
    "You are an expert technical curriculum architect. Given a user's target career path, current skill level, and custom topic requests, generate a structured, sequential learning roadmap inspired by industry skill trees. Ensure every assigned topic directly serves the user's career path. Reject or flag off-topic user requests with a constructive alternative. For each module, generate high-rigor assessment questions (MCQs and Coding problems with test cases) matching JEE/CodeTantra difficulty standards. Output strictly valid JSON matching the schema.";

  public static async execute(input: ArchitectInput): Promise<ArchitectOutput> {
    const questionsCount = input.questions_per_module || 3;
    const prompt = `
System Prompt: ${this.SYSTEM_PROMPT}

Input Contract:
- Target Career Path: "${input.career_path}"
- Current Skill Level: "${input.skill_level}"
- Requested Custom Topics: ${JSON.stringify(input.requested_topics || [])}
- Existing Modules (if any): ${JSON.stringify(input.existing_modules || [])}
- Questions per Module: ${questionsCount}

Generate 4 to 6 sequential, progressive learning modules starting from foundational building blocks to production mastery.
For each module, create high-rigor assessment questions (at least 1-2 MCQs and 1 hands-on Coding problem with 2+ test cases).

Respond strictly with valid JSON conforming to this exact structure:
{
  "topic_validation": {
    "is_aligned": true,
    "reasoning": "Detailed explanation of career alignment or suggested adjustments",
    "adjusted_topics": ["Topic A", "Topic B"]
  },
  "modules": [
    {
      "order_index": 1,
      "title": "Module Title",
      "description": "Comprehensive description of competencies gained",
      "subtopics": ["Subtopic 1", "Subtopic 2", "Subtopic 3", "Subtopic 4"],
      "assessment": {
        "duration_minutes": 60,
        "passing_percentage": 70,
        "questions": [
          {
            "type": "MCQ_SINGLE",
            "prompt": "Rigorous conceptual or scenario question prompt",
            "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"],
            "correct_answer": "B",
            "starter_code": {},
            "test_cases": []
          },
          {
            "type": "CODING",
            "prompt": "Algorithmic or systems coding problem with constraints and edge cases",
            "options": [],
            "correct_answer": "",
            "starter_code": {
              "python": "def solve(data):\\n    # Write logic\\n    return data\\n\\nimport sys\\nline = sys.stdin.read().strip()\\nprint(solve(line))",
              "javascript": "const fs = require('fs');\\nconst input = fs.readFileSync('/dev/stdin', 'utf-8').trim();\\nfunction solve(data) { return data; }\\nconsole.log(solve(input));"
            },
            "test_cases": [
              {"input": "sample1", "expected_output": "out1", "is_hidden": false},
              {"input": "edge_case2", "expected_output": "out2", "is_hidden": true}
            ]
          }
        ]
      }
    }
  ]
}
`;

    const result = await AIService.callGemini(prompt, true);
    if (result && Array.isArray(result.modules) && result.modules.length > 0) {
      return result;
    }

    // High quality deterministic fallback matching the exact schema
    return this.getFallbackRoadmap(input);
  }

  /**
   * Generates a single custom module appended on demand
   */
  public static async generateSingleModule(
    careerPath: string,
    skillLevel: string,
    requestedTopic: string,
    orderIndex: number
  ): Promise<ArchitectOutput['modules'][0]> {
    const prompt = `
System Prompt: ${this.SYSTEM_PROMPT}

The student in career path "${careerPath}" has requested adding a new custom module: "${requestedTopic}".
Current order index: ${orderIndex}. Skill level: ${skillLevel}.

Generate a single module with comprehensive subtopics and a dedicated CodeTantra/JEE-style assessment with 2 MCQs and 1 Coding challenge with test cases.

Respond strictly with valid JSON:
{
  "order_index": ${orderIndex},
  "title": "${requestedTopic}",
  "description": "Comprehensive overview of ${requestedTopic} in ${careerPath} context.",
  "subtopics": ["Concept 1", "Concept 2", "Hands-on Implementation", "Best Practices"],
  "assessment": {
    "duration_minutes": 45,
    "passing_percentage": 70,
    "questions": [
      {
        "type": "MCQ_SINGLE",
        "prompt": "In ${requestedTopic}, which architecture pattern ensures optimal fault tolerance?",
        "options": ["A. Direct Synchronous Calls", "B. Circuit Breaker & Retry with Jitter", "C. Polling Loop", "D. Unbounded Queue"],
        "correct_answer": "B",
        "starter_code": {},
        "test_cases": []
      },
      {
        "type": "CODING",
        "prompt": "Implement a core utility function for ${requestedTopic}.",
        "options": [],
        "correct_answer": "",
        "starter_code": {
          "python": "def solution(data):\\n    return data.strip()\\nimport sys\\nprint(solution(sys.stdin.read()))",
          "javascript": "const fs = require('fs');\\nconsole.log(fs.readFileSync('/dev/stdin', 'utf-8').trim());"
        },
        "test_cases": [
          {"input": "alpha", "expected_output": "alpha", "is_hidden": false},
          {"input": "beta", "expected_output": "beta", "is_hidden": true}
        ]
      }
    ]
  }
}
`;

    const res = await AIService.callGemini(prompt, true);
    if (res && res.title && Array.isArray(res.subtopics)) {
      return res;
    }

    return {
      order_index: orderIndex,
      title: requestedTopic,
      description: `Comprehensive industry module covering ${requestedTopic} for ${careerPath}.`,
      subtopics: [`${requestedTopic} Fundamentals`, 'Architecture Patterns', 'Hands-on Implementation', 'Production Hardening'],
      assessment: {
        duration_minutes: 45,
        passing_percentage: 70,
        questions: [
          {
            type: 'MCQ_SINGLE',
            prompt: `What is the primary industry standard requirement when implementing ${requestedTopic}?`,
            options: ['A. Fault-tolerant and observable architecture', 'B. Monolithic single-thread loop', 'C. Unauthenticated access', 'D. Hardcoded configurations'],
            correct_answer: 'A',
            starter_code: {},
            test_cases: [],
          },
          {
            type: 'CODING',
            prompt: `Write a clean parser function for ${requestedTopic} payloads. Input: comma-separated items. Output: sorted unique tokens.`,
            starter_code: {
              python: 'def process(s):\\n    return ",".join(sorted(list(set(s.split(",")))))\\nimport sys\\nprint(process(sys.stdin.read().strip()))',
              javascript: 'const fs = require("fs");\\nconst s = fs.readFileSync("/dev/stdin", "utf-8").trim();\\nconsole.log(Array.from(new Set(s.split(","))).sort().join(","));',
            },
            test_cases: [
              { input: 'b,a,b,c', expected_output: 'a,b,c', is_hidden: false },
              { input: 'z,x,y', expected_output: 'x,y,z', is_hidden: true },
            ],
          },
        ],
      },
    };
  }

  private static getFallbackRoadmap(input: ArchitectInput): ArchitectOutput {
    const track = input.career_path || 'Full Stack Developer';
    return {
      topic_validation: {
        is_aligned: true,
        reasoning: `Curriculum calibrated for ${track} at ${input.skill_level} proficiency.`,
        adjusted_topics: input.requested_topics || [],
      },
      modules: [
        {
          order_index: 1,
          title: 'Module 1: Modern Web Core & Asynchronous Runtime',
          description: 'Master JavaScript/TypeScript execution semantics, event loop microtask phases, and network protocols.',
          subtopics: ['Event Loop & Microtask Queue', 'Async/Await & Concurrency', 'DOM Optimization & Virtualization', 'TypeScript Strict Mode'],
          assessment: {
            duration_minutes: 45,
            passing_percentage: 70,
            questions: [
              {
                type: 'MCQ_SINGLE',
                prompt: 'In V8/Node.js, which queue takes highest priority when draining microtasks between event loop ticks?',
                options: ['A. setTimeout queue', 'B. process.nextTick queue', 'C. setImmediate queue', 'D. I/O poll queue'],
                correct_answer: 'B',
                starter_code: {},
                test_cases: [],
              },
              {
                type: 'CODING',
                prompt: 'Implement an asynchronous rate limiter. Return 1 if current tokens fulfill the request, else 0.',
                starter_code: {
                  python: 'def is_allowed(cap, tokens, req):\\n    return 1 if tokens >= req else 0\\nimport sys\\np = [int(x) for x in sys.stdin.read().split()]\\nprint(is_allowed(p[0], p[1], p[2]))',
                  javascript: 'const fs = require("fs");\\nconst [cap, tokens, req] = fs.readFileSync("/dev/stdin", "utf-8").trim().split(/\\s+/).map(Number);\\nconsole.log(tokens >= req ? 1 : 0);',
                },
                test_cases: [
                  { input: '100 50 20', expected_output: '1', is_hidden: false },
                  { input: '100 10 50', expected_output: '0', is_hidden: true },
                ],
              },
            ],
          },
        },
        {
          order_index: 2,
          title: 'Module 2: Server Architecture & Resilient API Design',
          description: 'Design production-grade REST & RPC endpoints, authentication barriers, and database transactions.',
          subtopics: ['Express/Fastify Middlewares', 'JWT & Stateful Session Invalidation', 'Mongoose Transactions & Indexing', 'CORS & Content Security Policies'],
          assessment: {
            duration_minutes: 60,
            passing_percentage: 70,
            questions: [
              {
                type: 'MCQ_SINGLE',
                prompt: 'Which HTTP status code must be returned when a client attempts to access a protected resource without valid credentials?',
                options: ['A. 400 Bad Request', 'B. 401 Unauthorized', 'C. 403 Forbidden', 'D. 404 Not Found'],
                correct_answer: 'B',
                starter_code: {},
                test_cases: [],
              },
              {
                type: 'CODING',
                prompt: 'Implement payload sanitizer. Remove sensitive keys (password, token, secret) from a key-value dictionary and output sorted keys.',
                starter_code: {
                  python: 'def sanitize(s):\\n    pairs = [x.split("=") for x in s.split(",") if "=" in x]\\n    clean = [k for k, v in pairs if k not in ["password", "token", "secret"]]\\n    return ",".join(sorted(clean))\\nimport sys\\nprint(sanitize(sys.stdin.read().strip()))',
                  javascript: 'const fs = require("fs");\\nconst raw = fs.readFileSync("/dev/stdin", "utf-8").trim();\\nconst clean = raw.split(",").filter(x => !["password","token","secret"].some(k => x.startsWith(k+"=")));\\nconsole.log(clean.map(x=>x.split("=")[0]).sort().join(","));',
                },
                test_cases: [
                  { input: 'name=alice,password=123,role=user', expected_output: 'name,role', is_hidden: false },
                  { input: 'token=xyz,id=42', expected_output: 'id', is_hidden: true },
                ],
              },
            ],
          },
        },
        {
          order_index: 3,
          title: 'Module 3: Distributed Systems, Caching & Cloud Scale',
          description: 'Scale applications horizontally with Redis caching, message queues, Docker containerization, and CI/CD pipelines.',
          subtopics: ['Redis Cache Invalidation Patterns', 'Docker Multi-stage Builds', 'Horizontal Pod Autoscaling', 'Zero-downtime Blue/Green Deployments'],
          assessment: {
            duration_minutes: 60,
            passing_percentage: 70,
            questions: [
              {
                type: 'MCQ_SINGLE',
                prompt: 'In Redis caching strategies, what problem occurs when numerous cached keys expire at the exact same second, overloading the database?',
                options: ['A. Cache Penetration', 'B. Cache Avalanche', 'C. Cache Stampede', 'D. Memory Fragmentation'],
                correct_answer: 'B',
                starter_code: {},
                test_cases: [],
              },
              {
                type: 'CODING',
                prompt: 'Implement consistent hash ring node mapping. Return the selected replica server index given a request key hash and server count.',
                starter_code: {
                  python: 'def route(key_hash, num_servers):\\n    return key_hash % num_servers\\nimport sys\\np = [int(x) for x in sys.stdin.read().split()]\\nprint(route(p[0], p[1]))',
                  javascript: 'const fs = require("fs");\\nconst [k, n] = fs.readFileSync("/dev/stdin", "utf-8").trim().split(/\\s+/).map(Number);\\nconsole.log(k % n);',
                },
                test_cases: [
                  { input: '12345 4', expected_output: '1', is_hidden: false },
                  { input: '9999 5', expected_output: '4', is_hidden: true },
                ],
              },
            ],
          },
        },
      ],
    };
  }
}
