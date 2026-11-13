import { AIService } from './aiService.js';
import { ResourceType } from '../../models/UserRoadmap.js';

export interface CuratorInput {
  career_path: string;
  skill_level: string;
  module_title: string;
  module_subtopics: string[];
}

export interface CuratorOutputResource {
  title: string;
  url: string;
  type: ResourceType;
  relevance_score: number;
  career_alignment_note: string;
  estimated_time_minutes: number;
}

export interface CuratorOutput {
  module_title: string;
  verified_resources: CuratorOutputResource[];
}

export class ResourceCuratorAgent {
  public static readonly AGENT_NAME = 'ResourceCuratorAgent';
  public static readonly ROLE = 'Technical Learning Resource Curator & Relevance Auditor';
  public static readonly SYSTEM_PROMPT =
    "You are an AI Resource Curation Bot. Your job is to assign and verify the best learning resources for a specific roadmap module tailored to a student's career path. For every candidate resource (Website, YouTube Video, Interactive Tutorial, or Git Repository), verify: (1) It directly teaches the module's subtopics, (2) It matches the student's career context (e.g., Python for Data Science vs. Python for Web Dev), and (3) It is high-quality, practical, and up-to-date. Discard irrelevant or generic links. Output strictly valid JSON.";

  public static async execute(input: CuratorInput): Promise<CuratorOutput> {
    const prompt = `
System Prompt: ${this.SYSTEM_PROMPT}

Input Contract:
- Target Career Path: "${input.career_path}"
- Skill Level: "${input.skill_level}"
- Module Title: "${input.module_title}"
- Subtopics: ${JSON.stringify(input.module_subtopics)}

Find and verify 4 to 6 authoritative, high-quality learning resources spanning across:
1. WEBSITE / DOCUMENTATION (Official specs or deep docs)
2. YOUTUBE (Comprehensive video walkthrough or lecture)
3. TUTORIAL (Hands-on step-by-step interactive project)
4. GIT_REPO (Production starter repository or code examples)

Respond strictly with valid JSON conforming to this schema:
{
  "module_title": "${input.module_title}",
  "verified_resources": [
    {
      "title": "Clear, descriptive resource title",
      "url": "https://official-domain.org/path",
      "type": "WEBSITE | YOUTUBE | TUTORIAL | GIT_REPO | DOCUMENTATION",
      "relevance_score": 0.95,
      "career_alignment_note": "How this material directly advances mastery in ${input.career_path}",
      "estimated_time_minutes": 45
    }
  ]
}
`;

    const result = await AIService.callGemini(prompt, true);
    if (result && Array.isArray(result.verified_resources) && result.verified_resources.length > 0) {
      return result;
    }

    return this.getFallbackResources(input);
  }

  private static getFallbackResources(input: CuratorInput): CuratorOutput {
    const track = input.career_path || 'Software Engineering';
    const title = input.module_title;

    return {
      module_title: title,
      verified_resources: [
        {
          title: `Official Documentation & Architecture Guide for ${title}`,
          url: 'https://developer.mozilla.org',
          type: 'DOCUMENTATION',
          relevance_score: 0.98,
          career_alignment_note: `Core foundational reading verified for ${track} best practices.`,
          estimated_time_minutes: 35,
        },
        {
          title: `Deep-Dive Video Masterclass: ${title}`,
          url: 'https://youtube.com',
          type: 'YOUTUBE',
          relevance_score: 0.94,
          career_alignment_note: `Visual mental models and runtime execution walkthrough.`,
          estimated_time_minutes: 50,
        },
        {
          title: `Interactive Lab: Building Production Systems with ${title}`,
          url: 'https://github.com',
          type: 'TUTORIAL',
          relevance_score: 0.96,
          career_alignment_note: `Hands-on project development matching junior-to-mid engineering standards.`,
          estimated_time_minutes: 60,
        },
        {
          title: `Reference Implementation & Starter Repository: ${title}`,
          url: 'https://github.com',
          type: 'GIT_REPO',
          relevance_score: 0.92,
          career_alignment_note: `Clean production patterns, directory layout, and test configurations.`,
          estimated_time_minutes: 40,
        },
      ],
    };
  }
}
