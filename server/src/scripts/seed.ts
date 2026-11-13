import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ENV } from '../config/env.js';
import {
  User,
  StudentProfile,
  CareerRoadmap,
  RoadmapProgress,
  Question,
  Examination,
  Assignment,
  LearningStreak,
} from '../models/index.js';

export const seedDatabase = async () => {
  try {
    await mongoose.connect(ENV.MONGODB_URI);
    console.log('🌱 Connected to MongoDB for seeding...');

    // Clear existing collections
    await User.deleteMany({});
    await StudentProfile.deleteMany({});
    await CareerRoadmap.deleteMany({});
    await RoadmapProgress.deleteMany({});
    await Question.deleteMany({});
    await Examination.deleteMany({});
    await Assignment.deleteMany({});
    await LearningStreak.deleteMany({});

    console.log('🧹 Purged existing collections.');

    // 1. Create Admin & Student Users
    const salt = await bcrypt.genSalt(10);
    const adminPasswordHash = await bcrypt.hash('admin123', salt);
    const studentPasswordHash = await bcrypt.hash('student123', salt);

    const adminUser = await User.create({
      fullName: 'Dr. Sarah Connor (Admin)',
      email: 'admin@careerpath.ai',
      passwordHash: adminPasswordHash,
      role: 'admin',
      collegeName: 'National Institute of Technology',
      department: 'Computer Science & Engineering',
      yearOfStudy: 'Faculty',
      studentRegNo: 'ADMIN-001',
    });

    const studentUser = await User.create({
      fullName: 'Aakash Sharma',
      email: 'student@careerpath.ai',
      passwordHash: studentPasswordHash,
      role: 'student',
      collegeName: 'Apex Engineering College',
      department: 'Information Technology',
      yearOfStudy: '3rd Year',
      studentRegNo: 'IT2024-8842',
    });

    // 2. Student Profile & Streak
    await StudentProfile.create({
      userId: studentUser._id,
      careerGoal: 'Full Stack Developer',
      technicalInterests: ['React', 'TypeScript', 'Node.js', 'System Design'],
      knownLanguages: ['JavaScript', 'Python', 'Java'],
      skillLevel: 'intermediate',
      dailyAvailabilityHours: 3,
      shortTermObjective: 'Campus Placement & Tier-1 Product Engineering',
      onboardingCompleted: true,
    });

    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    await LearningStreak.create({
      userId: studentUser._id,
      currentStreak: 4,
      longestStreak: 7,
      lastActiveDate: yesterdayStr,
      activeDates: [yesterdayStr],
    });

    // 3. Career Roadmaps (Roadmap.sh inspired curricula)
    const fullStackRoadmap = await CareerRoadmap.create({
      careerTrackId: 'Full Stack Developer',
      title: 'Full Stack Developer Roadmap',
      description:
        'A comprehensive roadmap to master modern full stack web development: frontend, backend, databases, testing, and cloud deployment.',
      estimatedWeeks: 20,
      stages: [
        {
          stageId: 'stage-1',
          title: 'Stage 1: Programming Fundamentals & Web Core',
          order: 1,
          topics: [
            {
              topicId: 'html-css-modern',
              title: 'Modern HTML5 & Semantic Web',
              description: 'Learn modern semantic tags, accessibility (a11y), responsive layouts, and CSS Flexbox/Grid.',
              difficulty: 'beginner',
              prerequisites: [],
              resources: [
                { title: 'MDN Web Docs: HTML Semantics', url: 'https://developer.mozilla.org', type: 'doc' },
                { title: 'CSS-Tricks: Complete Guide to Flexbox', url: 'https://css-tricks.com', type: 'article' },
              ],
            },
            {
              topicId: 'js-deep-dive',
              title: 'JavaScript ES6+ Deep Dive',
              description: 'Closures, Event Loop, Promises, Async/Await, Prototypes, and DOM manipulation.',
              difficulty: 'beginner',
              prerequisites: ['html-css-modern'],
              resources: [
                { title: 'JavaScript.info Complete Tutorial', url: 'https://javascript.info', type: 'tutorial' },
              ],
            },
            {
              topicId: 'git-collaboration',
              title: 'Git Version Control & GitHub',
              description: 'Branching strategies, pull requests, resolving merge conflicts, and interactive rebase.',
              difficulty: 'beginner',
              prerequisites: [],
              resources: [
                { title: 'Git Official Book', url: 'https://git-scm.com/book/en/v2', type: 'doc' },
              ],
            },
          ],
        },
        {
          stageId: 'stage-2',
          title: 'Stage 2: Frontend Engineering',
          order: 2,
          topics: [
            {
              topicId: 'react-fundamentals',
              title: 'React Core & Hooks',
              description: 'Components, JSX, useState, useEffect, custom hooks, and reconciliation engine.',
              difficulty: 'intermediate',
              prerequisites: ['js-deep-dive'],
              resources: [
                { title: 'React Official Documentation', url: 'https://react.dev', type: 'doc' },
              ],
            },
            {
              topicId: 'typescript-mastery',
              title: 'TypeScript for Frontend & Backend',
              description: 'Generics, union types, interfaces, utility types, and strict type safety.',
              difficulty: 'intermediate',
              prerequisites: ['react-fundamentals'],
              resources: [
                { title: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs', type: 'doc' },
              ],
            },
            {
              topicId: 'state-management',
              title: 'Client State & Query Caching',
              description: 'Context API, Zustand, React Query/TanStack Query for server state management.',
              difficulty: 'intermediate',
              prerequisites: ['react-fundamentals', 'typescript-mastery'],
              resources: [
                { title: 'TanStack Query Guides', url: 'https://tanstack.com/query', type: 'doc' },
              ],
            },
          ],
        },
        {
          stageId: 'stage-3',
          title: 'Stage 3: Backend & REST Architecture',
          order: 3,
          topics: [
            {
              topicId: 'nodejs-express',
              title: 'Node.js Runtime & Express.js',
              description: 'Event-driven non-blocking I/O, middleware patterns, routing, and error handling.',
              difficulty: 'intermediate',
              prerequisites: ['js-deep-dive'],
              resources: [
                { title: 'Express.js Guide', url: 'https://expressjs.com', type: 'doc' },
              ],
            },
            {
              topicId: 'rest-api-security',
              title: 'REST API Design & Authentication',
              description: 'JWT tokens, bcrypt hashing, rate limiting, CORS, input sanitization, and OAuth2.',
              difficulty: 'intermediate',
              prerequisites: ['nodejs-express'],
              resources: [
                { title: 'OWASP REST Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org', type: 'article' },
              ],
            },
          ],
        },
        {
          stageId: 'stage-4',
          title: 'Stage 4: Databases & Persistence',
          order: 4,
          topics: [
            {
              topicId: 'mongodb-mongoose',
              title: 'MongoDB & Mongoose ODM',
              description: 'Document data modeling, indexing, aggregation pipelines, and ACID transactions.',
              difficulty: 'intermediate',
              prerequisites: ['nodejs-express'],
              resources: [
                { title: 'MongoDB University', url: 'https://learn.mongodb.com', type: 'tutorial' },
              ],
            },
            {
              topicId: 'sql-relational',
              title: 'Relational Databases & PostgreSQL',
              description: 'Normalization, joins, indexes, foreign keys, and query optimization.',
              difficulty: 'intermediate',
              prerequisites: [],
              resources: [
                { title: 'PostgreSQL Tutorial', url: 'https://www.postgresqltutorial.com', type: 'tutorial' },
              ],
            },
          ],
        },
        {
          stageId: 'stage-5',
          title: 'Stage 5: DevOps, Testing & Cloud',
          order: 5,
          topics: [
            {
              topicId: 'docker-containers',
              title: 'Docker & Containerization',
              description: 'Dockerfiles, multi-stage builds, volumes, networking, and Docker Compose.',
              difficulty: 'advanced',
              prerequisites: ['mongodb-mongoose'],
              resources: [
                { title: 'Docker Official Docs', url: 'https://docs.docker.com', type: 'doc' },
              ],
            },
            {
              topicId: 'ci-cd-pipelines',
              title: 'CI/CD & Cloud Deployment',
              description: 'GitHub Actions automated testing, build artifacts, container registry, and cloud hosting.',
              difficulty: 'advanced',
              prerequisites: ['docker-containers'],
              resources: [
                { title: 'GitHub Actions Documentation', url: 'https://docs.github.com/en/actions', type: 'doc' },
              ],
            },
          ],
        },
      ],
    });

    // Seed AI/ML Engineer Roadmap
    await CareerRoadmap.create({
      careerTrackId: 'AI/ML Engineer',
      title: 'AI & Machine Learning Engineer Roadmap',
      description: 'Master mathematics for ML, Python data ecosystem, Deep Learning, Transformers, LLMs, and MLOps.',
      estimatedWeeks: 24,
      stages: [
        {
          stageId: 'aiml-stage-1',
          title: 'Stage 1: Python, Math & Data Manipulation',
          order: 1,
          topics: [
            {
              topicId: 'python-scientific',
              title: 'NumPy, Pandas & Matplotlib',
              description: 'Array broadcasting, vectorization, dataframes, and exploratory data analysis.',
              difficulty: 'beginner',
              prerequisites: [],
              resources: [{ title: 'Python Data Science Handbook', url: 'https://jakevdp.github.io', type: 'tutorial' }],
            },
            {
              topicId: 'linear-algebra-calculus',
              title: 'Math for ML: Linear Algebra & Gradient Calculus',
              description: 'Eigenvalues, matrix factorization, partial derivatives, and gradient descent optimization.',
              difficulty: 'intermediate',
              prerequisites: ['python-scientific'],
              resources: [{ title: '3Blue1Brown Essence of Linear Algebra', url: 'https://3blue1brown.com', type: 'video' }],
            },
          ],
        },
        {
          stageId: 'aiml-stage-2',
          title: 'Stage 2: Classical Machine Learning',
          order: 2,
          topics: [
            {
              topicId: 'scikit-learn-algorithms',
              title: 'Supervised & Unsupervised Learning',
              description: 'Linear/Logistic regression, Decision Trees, Random Forests, SVM, and k-Means clustering.',
              difficulty: 'intermediate',
              prerequisites: ['linear-algebra-calculus'],
              resources: [{ title: 'Scikit-Learn Documentation', url: 'https://scikit-learn.org', type: 'doc' }],
            },
          ],
        },
        {
          stageId: 'aiml-stage-3',
          title: 'Stage 3: Deep Learning & Generative AI',
          order: 3,
          topics: [
            {
              topicId: 'pytorch-fundamentals',
              title: 'PyTorch & Neural Networks',
              description: 'Tensors, autograd, backpropagation, CNNs, RNNs, and custom training loops.',
              difficulty: 'advanced',
              prerequisites: ['scikit-learn-algorithms'],
              resources: [{ title: 'PyTorch Tutorials', url: 'https://pytorch.org/tutorials', type: 'tutorial' }],
            },
            {
              topicId: 'transformers-llms',
              title: 'Transformers, Attention & Large Language Models',
              description: 'Self-attention mechanisms, BERT, GPT, prompt engineering, RAG, and fine-tuning.',
              difficulty: 'advanced',
              prerequisites: ['pytorch-fundamentals'],
              resources: [{ title: 'Hugging Face NLP Course', url: 'https://huggingface.co/learn', type: 'doc' }],
            },
          ],
        },
      ],
    });

    // Seed DevOps Roadmap
    await CareerRoadmap.create({
      careerTrackId: 'DevOps Engineer',
      title: 'DevOps & Cloud Engineer Roadmap',
      description: 'Master Linux administration, networking, Docker, Kubernetes, Terraform IaC, and CI/CD automation.',
      estimatedWeeks: 18,
      stages: [
        {
          stageId: 'devops-stage-1',
          title: 'Stage 1: Linux & Shell Scripting',
          order: 1,
          topics: [
            {
              topicId: 'linux-bash',
              title: 'Linux Fundamentals & Bash Scripting',
              description: 'File permissions, process management, SSH, systemd, and cron automation.',
              difficulty: 'beginner',
              prerequisites: [],
              resources: [{ title: 'Linux Journey', url: 'https://linuxjourney.com', type: 'tutorial' }],
            },
          ],
        },
        {
          stageId: 'devops-stage-2',
          title: 'Stage 2: Containers & Orchestration',
          order: 2,
          topics: [
            {
              topicId: 'k8s-orchestration',
              title: 'Kubernetes Architecture & Helm',
              description: 'Pods, Deployments, Services, Ingress controllers, ConfigMaps, and Helm charts.',
              difficulty: 'advanced',
              prerequisites: ['linux-bash'],
              resources: [{ title: 'Kubernetes Documentation', url: 'https://kubernetes.io/docs', type: 'doc' }],
            },
          ],
        },
      ],
    });

    // 4. Initial Roadmap Progress for Student
    await RoadmapProgress.create({
      userId: studentUser._id,
      careerTrackId: 'Full Stack Developer',
      completedTopics: ['html-css-modern', 'git-collaboration'],
      inProgressTopics: ['js-deep-dive'],
      completionPercentage: 18,
    });

    // 5. Questions Bank
    const q1 = await Question.create({
      type: 'mcq',
      category: 'JavaScript & Web Fundamentals',
      title: 'Event Loop Execution Order',
      problemStatement:
        'In JavaScript, which of the following queues takes precedence during microtask execution before the next render frame and macrotask?',
      marks: 5,
      difficulty: 'easy',
      mcqData: {
        options: [
          { id: 0, text: 'setTimeout / setInterval callback queue (Macrotask)' },
          { id: 1, text: 'Promise.then / queueMicrotask queue (Microtask)' },
          { id: 2, text: 'requestAnimationFrame queue only' },
          { id: 3, text: 'DOM event listener queue' },
        ],
        correctOptionId: 1,
      },
    });

    const q2 = await Question.create({
      type: 'mcq',
      category: 'React & State Architecture',
      title: 'React Reconciliation and Keys',
      problemStatement:
        'Why should you avoid using an array index as a `key` prop when rendering a dynamic list in React?',
      marks: 5,
      difficulty: 'medium',
      mcqData: {
        options: [
          { id: 0, text: 'It triggers compiler syntax errors in TypeScript' },
          { id: 1, text: 'It can cause unintended state preservation or incorrect UI updates when items are reordered or removed' },
          { id: 2, text: 'React automatically forces a full page reload if an index is passed' },
          { id: 3, text: 'Keys are only required in class components, not functional components' },
        ],
        correctOptionId: 1,
      },
    });

    const q3 = await Question.create({
      type: 'coding',
      category: 'Data Structures & Algorithms',
      title: 'Valid Palindrome Filter',
      problemStatement:
        'Write a program that takes a string input and determines whether it is a palindrome considering only alphanumeric characters and ignoring cases. Print "true" or "false".\n\nInput Example: "A man, a plan, a canal: Panama"\nOutput Example: true',
      marks: 20,
      difficulty: 'medium',
      codingData: {
        supportedLanguages: ['python', 'javascript'],
        starterCode: {
          python: `import sys\nimport re\n\ndef is_palindrome(s):\n    # Write your solution here\n    cleaned = re.sub(r'[^a-zA-Z0-9]', '', s).lower()\n    return cleaned == cleaned[::-1]\n\nif __name__ == '__main__':\n    line = sys.stdin.read().strip()\n    print(str(is_palindrome(line)).lower())`,
          javascript: `const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim();\nconst cleaned = input.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();\nconsole.log(cleaned === cleaned.split('').reverse().join(''));`,
        },
        testCases: [
          { input: 'A man, a plan, a canal: Panama', expectedOutput: 'true', isHidden: false },
          { input: 'race a car', expectedOutput: 'false', isHidden: false },
          { input: ' ', expectedOutput: 'true', isHidden: true },
          { input: '0P', expectedOutput: 'false', isHidden: true },
        ],
      },
    });

    const q4 = await Question.create({
      type: 'coding',
      category: 'Algorithmic Problem Solving',
      title: 'Two Sum Target Indices',
      problemStatement:
        'Given an array of integers as comma-separated numbers on line 1, and a target integer on line 2, find the two indices whose sum equals the target. Print the zero-based indices separated by a space.\n\nInput Example:\n2,7,11,15\n9\n\nOutput Example:\n0 1',
      marks: 20,
      difficulty: 'medium',
      codingData: {
        supportedLanguages: ['python', 'javascript'],
        starterCode: {
          python: `import sys\n\ndef two_sum(nums, target):\n    lookup = {}\n    for i, num in enumerate(nums):\n        diff = target - num\n        if diff in lookup:\n            return f"{lookup[diff]} {i}"\n        lookup[num] = i\n    return ""\n\nlines = sys.stdin.read().strip().split('\\n')\nnums = [int(x.strip()) for x in lines[0].split(',')]\ntarget = int(lines[1].strip())\nprint(two_sum(nums, target))`,
          javascript: `const fs = require('fs');\nconst lines = fs.readFileSync(0, 'utf-8').trim().split('\\n');\nconst nums = lines[0].split(',').map(Number);\nconst target = Number(lines[1].trim());\nconst map = new Map();\nfor (let i = 0; i < nums.length; i++) {\n  const diff = target - nums[i];\n  if (map.has(diff)) {\n    console.log(map.get(diff) + ' ' + i);\n    break;\n  }\n  map.set(nums[i], i);\n}`,
        },
        testCases: [
          { input: '2,7,11,15\n9', expectedOutput: '0 1', isHidden: false },
          { input: '3,2,4\n6', expectedOutput: '1 2', isHidden: false },
          { input: '3,3\n6', expectedOutput: '0 1', isHidden: true },
        ],
      },
    });

    // 6. Examination: CodeTantra-Style Proctored Assessment
    await Examination.create({
      title: 'Full Stack Engineering Readiness Assessment',
      careerTrackId: 'Full Stack Developer',
      category: 'comprehensive',
      durationMinutes: 45,
      totalMarks: 50,
      passingMarks: 25,
      negativeMarkingPerWrong: 1,
      instructions: [
        'Total duration is 45 minutes. The timer will automatically submit when time expires.',
        'Webcam and microphone access are required for proctoring integrity.',
        'You may switch questions using the left navigation palette.',
        'Use the built-in Monaco Code Editor to compile and test your solution before final submission.',
        'Switching browser tabs more than 3 times will trigger an academic integrity flag.',
      ],
      proctoringConfig: {
        cameraRequired: true,
        microphoneRequired: true,
        tabSwitchLimit: 3,
      },
      questions: [q1._id, q2._id, q3._id, q4._id],
      isActive: true,
    });

    // 7. Daily Assignment
    await Assignment.create({
      careerTrackId: 'Full Stack Developer',
      relatedTopicId: 'js-deep-dive',
      title: 'Daily Challenge: Asynchronous Promise All Polyfill',
      description:
        'Implement an asynchronous function that mimics the behavior of Promise.all. It should accept an array of values/promises and resolve with an array of results, or reject immediately if any promise rejects.',
      type: 'coding',
      difficulty: 'medium',
      estimatedMinutes: 25,
      totalMarks: 10,
      scheduledDate: todayStr,
      content: {
        starterCode: `def promise_all_simulation(results):\n    # Simulate promise all outcome\n    return all(results)\n\nprint("Promise All validated")`,
        testCases: [
          { input: 'test', expectedOutput: 'Promise All validated', isHidden: false },
        ],
      },
    });

    console.log('✅ Database seeded successfully with production-ready curriculum, exams, and demo users!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
