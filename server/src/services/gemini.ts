import { GoogleGenAI, Type } from '@google/genai';
import type { StudentRow } from '../db/database.js';

const MODEL = 'gemini-2.5-flash';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export interface AssessmentAnswers {
  interests: string;
  favoriteSubjects: string;
  strengths: string;
  technicalSkills: string;
  nonTechnicalSkills: string;
  workingStyle: string;
  careerGoals: string;
}

export interface CareerRecommendation {
  title: string;
  matchScore: number;
  summary: string;
  whyItMatches: string;
  requiredSkills: string[];
  learningPath: string[];
  workEnvironment: string;
  growthOutlook: string;
}

export interface RoadmapTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface RoadmapStage {
  stageNumber: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  description: string;
  skills: string[];
  milestones: string[];
  suggestedProject: string;
  tasks: RoadmapTask[];
}

export interface LabReport {
  challengeCompleted: string;
  studentApproach: string;
  strengthsDemonstrated: string[];
  areasToImprove: string[];
  suggestedNextSteps: string[];
  recommendedCategoryNote: string;
}

export async function generateCareerRecommendations(
  answers: AssessmentAnswers,
  student: StudentRow
): Promise<{ recommendations: CareerRecommendation[]; isAiLive: boolean }> {
  const ai = getAiClient();
  if (ai) {
    try {
      const prompt = `You are Career Compass, an expert AI career counselor for students.
Analyze this student's profile and assessment responses, and recommend exactly 3 personalized career paths.
Student Profile: Name=${student.name}, Education=${student.education_level}, Interests=${student.interests}, Goals=${student.goals}.
Assessment Answers:
- Interests & Hobbies: ${answers.interests}
- Favorite Subjects: ${answers.favoriteSubjects}
- Strengths & Abilities: ${answers.strengths}
- Technical Skills: ${answers.technicalSkills}
- Non-Technical Skills: ${answers.nonTechnicalSkills}
- Preferred Working Style: ${answers.workingStyle}
- Career Goals: ${answers.careerGoals}

Ensure recommendations are genuinely tailored to their answers, not generic.`;

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                matchScore: { type: Type.INTEGER },
                summary: { type: Type.STRING },
                whyItMatches: { type: Type.STRING },
                requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                learningPath: { type: Type.ARRAY, items: { type: Type.STRING } },
                workEnvironment: { type: Type.STRING },
                growthOutlook: { type: Type.STRING },
              },
              required: [
                'title',
                'matchScore',
                'summary',
                'whyItMatches',
                'requiredSkills',
                'learningPath',
                'workEnvironment',
                'growthOutlook',
              ],
            },
          },
        },
      });

      const parsed = JSON.parse(response.text || '[]') as CareerRecommendation[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { recommendations: parsed.slice(0, 3), isAiLive: true };
      }
    } catch (err) {
      console.error('Gemini recommendation error, using fallback:', err);
    }
  }

  // Deterministic, answer-aware fallback when GEMINI_API_KEY is not configured
  const text = `${answers.interests} ${answers.favoriteSubjects} ${answers.strengths} ${answers.technicalSkills} ${answers.careerGoals}`.toLowerCase();
  const pool: CareerRecommendation[] = [];

  if (text.includes('code') || text.includes('web') || text.includes('software') || text.includes('build') || text.includes('computer')) {
    pool.push({
      title: 'Web Development',
      matchScore: 94,
      summary: 'Design and build interactive websites and modern web applications.',
      whyItMatches: `Your interest in ${answers.interests || 'building things'} and ${answers.favoriteSubjects || 'technology'} aligns strongly with creating user-facing web products.`,
      requiredSkills: ['HTML5 & Semantic Markup', 'CSS & Responsive Design', 'JavaScript / TypeScript', 'React', 'Git & Version Control'],
      learningPath: ['HTML & CSS Fundamentals', 'JavaScript & DOM', 'React & State Management', 'Full-Stack APIs & Portfolio'],
      workEnvironment: 'Collaborative tech teams, remote-friendly, project-based',
      growthOutlook: 'High demand across startups, agencies, and enterprise',
    });
  }

  if (text.includes('design') || text.includes('art') || text.includes('ui') || text.includes('ux') || text.includes('creative') || text.includes('visual')) {
    pool.push({
      title: 'UI/UX Design',
      matchScore: 91,
      summary: 'Craft intuitive, accessible, and visually compelling digital experiences.',
      whyItMatches: `Your creative strengths (${answers.strengths || 'visual thinking'}) and focus on user experience make UI/UX Design a natural fit.`,
      requiredSkills: ['Wireframing & Prototyping', 'Figma', 'User Research', 'Visual Hierarchy', 'Accessibility'],
      learningPath: ['Design Principles & Typography', 'Figma & Component Systems', 'User Research & Testing', 'Case Study Portfolio'],
      workEnvironment: 'Design studios, product teams, cross-functional collaboration',
      growthOutlook: 'Strong demand as companies prioritize digital product experience',
    });
  }

  if (text.includes('data') || text.includes('math') || text.includes('analy') || text.includes('science') || text.includes('number') || text.includes('research')) {
    pool.push({
      title: 'Data Science & Analytics',
      matchScore: 90,
      summary: 'Turn raw datasets into actionable insights, dashboards, and predictive models.',
      whyItMatches: `Your analytical mindset and interest in ${answers.favoriteSubjects || 'problem-solving'} suit data-driven decision making.`,
      requiredSkills: ['SQL', 'Python & Pandas', 'Data Visualization', 'Statistics', 'Critical Thinking'],
      learningPath: ['Spreadsheets & SQL', 'Python for Data Analysis', 'Statistics & Storytelling', 'End-to-End Data Projects'],
      workEnvironment: 'Data teams across finance, healthcare, tech, and consulting',
      growthOutlook: 'Rapidly growing field with high impact across industries',
    });
  }

  if (text.includes('market') || text.includes('write') || text.includes('social') || text.includes('brand') || text.includes('communicat')) {
    pool.push({
      title: 'Digital Marketing',
      matchScore: 88,
      summary: 'Grow brands and engage audiences through content, SEO, and data-backed campaigns.',
      whyItMatches: `Your communication skills (${answers.nonTechnicalSkills || 'storytelling'}) and creative energy fit modern digital marketing.`,
      requiredSkills: ['Content Strategy', 'SEO & Analytics', 'Campaign Planning', 'Copywriting', 'Audience Research'],
      learningPath: ['Marketing Fundamentals', 'SEO & Content Creation', 'Analytics & A/B Testing', 'Live Campaign Portfolio'],
      workEnvironment: 'Marketing agencies, brand teams, fast-paced creative environments',
      growthOutlook: 'Steady demand as businesses compete for digital attention',
    });
  }

  if (text.includes('business') || text.includes('lead') || text.includes('manage') || text.includes('strategy') || text.includes('plan')) {
    pool.push({
      title: 'Business & Product Analysis',
      matchScore: 87,
      summary: 'Bridge business goals and technology by defining requirements and solving operational problems.',
      whyItMatches: `Your ${answers.workingStyle || 'structured'} working style and goal of ${answers.careerGoals || 'making an impact'} align with product and business analysis.`,
      requiredSkills: ['Requirements Gathering', 'SQL & Excel', 'Stakeholder Communication', 'Process Mapping', 'Agile'],
      learningPath: ['Business Fundamentals', 'Data & SQL Basics', 'Agile & User Stories', 'Case Studies'],
      workEnvironment: 'Product teams, consulting firms, enterprise operations',
      growthOutlook: 'Consistent demand for professionals who connect strategy and execution',
    });
  }

  const defaults: CareerRecommendation[] = [
    {
      title: 'Web Development',
      matchScore: 86,
      summary: 'Design and build interactive websites and modern web applications.',
      whyItMatches: 'A versatile, high-growth field that blends logical problem-solving with visible creative results.',
      requiredSkills: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Git'],
      learningPath: ['HTML & CSS', 'JavaScript', 'React', 'Portfolio Projects'],
      workEnvironment: 'Collaborative, remote-friendly, project-driven',
      growthOutlook: 'High demand across industries',
    },
    {
      title: 'UI/UX Design',
      matchScore: 84,
      summary: 'Craft intuitive, accessible, and visually compelling digital experiences.',
      whyItMatches: 'Ideal for combining empathy, visual clarity, and structured problem-solving.',
      requiredSkills: ['Figma', 'Wireframing', 'User Research', 'Design Systems', 'Accessibility'],
      learningPath: ['Design Basics', 'Figma', 'User Testing', 'Portfolio'],
      workEnvironment: 'Cross-functional product and design teams',
      growthOutlook: 'Strong demand in digital products',
    },
    {
      title: 'Data Science & Analytics',
      matchScore: 82,
      summary: 'Turn raw datasets into actionable insights and clear visual stories.',
      whyItMatches: 'Great for curious minds who enjoy uncovering patterns and answering questions with evidence.',
      requiredSkills: ['SQL', 'Python', 'Statistics', 'Data Visualization', 'Communication'],
      learningPath: ['SQL & Spreadsheets', 'Python', 'Statistics', 'Capstone Analysis'],
      workEnvironment: 'Analytical teams across tech, finance, and research',
      growthOutlook: 'Rapidly growing demand',
    },
  ];

  for (const d of defaults) {
    if (pool.length >= 3) break;
    if (!pool.some((p) => p.title === d.title)) {
      pool.push(d);
    }
  }

  return { recommendations: pool.slice(0, 3), isAiLive: false };
}

export async function generateCareerRoadmap(
  careerTitle: string,
  student: StudentRow
): Promise<{ stages: RoadmapStage[]; isAiLive: boolean }> {
  const ai = getAiClient();
  if (ai) {
    try {
      const prompt = `Create a personalized 6-stage learning roadmap for a student pursuing "${careerTitle}".
Student: ${student.name}, Education: ${student.education_level}, Interests: ${student.interests}, Goals: ${student.goals}.
Include Beginner, Intermediate, and Advanced stages. Each stage must have 3-4 actionable tasks.`;

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                stageNumber: { type: Type.INTEGER },
                level: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                milestones: { type: Type.ARRAY, items: { type: Type.STRING } },
                suggestedProject: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      completed: { type: Type.BOOLEAN },
                    },
                    required: ['id', 'title', 'completed'],
                  },
                },
              },
              required: ['stageNumber', 'level', 'title', 'description', 'skills', 'milestones', 'suggestedProject', 'tasks'],
            },
          },
        },
      });

      const parsed = JSON.parse(response.text || '[]') as RoadmapStage[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { stages: parsed, isAiLive: true };
      }
    } catch (err) {
      console.error('Gemini roadmap error, using fallback:', err);
    }
  }

  const stages: RoadmapStage[] = [
    {
      stageNumber: 1,
      level: 'Beginner',
      title: `${careerTitle} Foundations`,
      description: `Build your core mental models and essential terminology for ${careerTitle}.`,
      skills: ['Core Concepts', 'Industry Terminology', 'Tooling Setup'],
      milestones: ['Understand the role and daily workflow', 'Set up your learning workspace'],
      suggestedProject: `Create a one-page summary or starter exercise in ${careerTitle}`,
      tasks: [
        { id: 's1-t1', title: `Read an introductory guide to ${careerTitle}`, completed: false },
        { id: 's1-t2', title: 'Set up your primary tools and workspace', completed: false },
        { id: 's1-t3', title: 'Complete your first beginner exercise', completed: false },
      ],
    },
    {
      stageNumber: 2,
      level: 'Beginner',
      title: 'Core Building Blocks',
      description: 'Practice the fundamental techniques used every day by professionals.',
      skills: ['Foundational Techniques', 'Structured Problem Solving'],
      milestones: ['Complete 3 guided practice exercises'],
      suggestedProject: 'Build a small guided mini-project applying core concepts',
      tasks: [
        { id: 's2-t1', title: 'Learn core syntax / principles', completed: false },
        { id: 's2-t2', title: 'Practice with 3 small hands-on exercises', completed: false },
        { id: 's2-t3', title: 'Review and document what you learned', completed: false },
      ],
    },
    {
      stageNumber: 3,
      level: 'Intermediate',
      title: 'Applied Workflows & Tools',
      description: 'Combine individual skills into real-world workflows.',
      skills: ['Workflow Automation', 'Debugging & Iteration', 'Collaboration'],
      milestones: ['Ship a functional intermediate project'],
      suggestedProject: `Intermediate ${careerTitle} case study or interactive app`,
      tasks: [
        { id: 's3-t1', title: 'Learn industry-standard frameworks or tools', completed: false },
        { id: 's3-t2', title: 'Build an intermediate project from scratch', completed: false },
        { id: 's3-t3', title: 'Seek feedback and iterate on your work', completed: false },
      ],
    },
    {
      stageNumber: 4,
      level: 'Intermediate',
      title: 'Real-World Problem Solving',
      description: 'Tackle open-ended challenges with constraints and trade-offs.',
      skills: ['System Thinking', 'Quality & Testing', 'Communication'],
      milestones: ['Solve an open-ended scenario in the Career Try-Out Lab'],
      suggestedProject: 'Documented case study explaining your decisions',
      tasks: [
        { id: 's4-t1', title: 'Complete a Career Try-Out Lab challenge', completed: false },
        { id: 's4-t2', title: 'Write a short case study of your approach', completed: false },
        { id: 's4-t3', title: 'Identify and close 2 skill gaps', completed: false },
      ],
    },
    {
      stageNumber: 5,
      level: 'Advanced',
      title: 'Capstone Project',
      description: 'Synthesize everything into a polished, portfolio-worthy capstone.',
      skills: ['End-to-End Execution', 'Performance & Polish'],
      milestones: ['Publish your capstone project online'],
      suggestedProject: `Full ${careerTitle} Capstone Project`,
      tasks: [
        { id: 's5-t1', title: 'Scope and plan your capstone project', completed: false },
        { id: 's5-t2', title: 'Build, test, and refine the deliverable', completed: false },
        { id: 's5-t3', title: 'Publish and share for peer review', completed: false },
      ],
    },
    {
      stageNumber: 6,
      level: 'Advanced',
      title: 'Portfolio & Career Readiness',
      description: 'Prepare your portfolio, resume, and interview stories.',
      skills: ['Portfolio Storytelling', 'Interview Prep', 'Networking'],
      milestones: ['Ready to apply for internships or entry-level roles'],
      suggestedProject: 'Personal Portfolio Website',
      tasks: [
        { id: 's6-t1', title: 'Assemble 2–3 strong projects in a portfolio', completed: false },
        { id: 's6-t2', title: 'Practice explaining your projects clearly', completed: false },
        { id: 's6-t3', title: 'Ask the AI Career Agent for mock interview prep', completed: false },
      ],
    },
  ];

  return { stages, isAiLive: false };
}

export async function evaluateLabChallenge(
  category: string,
  challengeTitle: string,
  submission: string,
  student: StudentRow
): Promise<{ report: LabReport; isAiLive: boolean }> {
  const ai = getAiClient();
  if (ai) {
    try {
      const prompt = `You are evaluating an exploratory Career Try-Out Lab activity (NOT a scientific aptitude test).
Student: ${student.name} (${student.education_level}).
Category: ${category}
Challenge: ${challengeTitle}
Student's Submission:
"""
${submission}
"""
Provide encouraging, specific, constructive feedback in a Career Exploration Report.`;

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              challengeCompleted: { type: Type.STRING },
              studentApproach: { type: Type.STRING },
              strengthsDemonstrated: { type: Type.ARRAY, items: { type: Type.STRING } },
              areasToImprove: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestedNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
              recommendedCategoryNote: { type: Type.STRING },
            },
            required: [
              'challengeCompleted',
              'studentApproach',
              'strengthsDemonstrated',
              'areasToImprove',
              'suggestedNextSteps',
              'recommendedCategoryNote',
            ],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}') as LabReport;
      if (parsed.challengeCompleted) {
        return { report: parsed, isAiLive: true };
      }
    } catch (err) {
      console.error('Gemini lab evaluation error, using fallback:', err);
    }
  }

  const wordCount = submission.trim().split(/\s+/).length;
  return {
    report: {
      challengeCompleted: `${category}: ${challengeTitle}`,
      studentApproach: `You submitted a ${wordCount}-word response outlining your reasoning and proposed solution.`,
      strengthsDemonstrated: [
        'Willingness to engage with a realistic profession scenario',
        wordCount > 25 ? 'Clear, structured explanation of your thought process' : 'Concise problem-solving focus',
      ],
      areasToImprove: [
        'Consider adding concrete examples or edge cases to strengthen your solution',
        'Connect your solution to measurable outcomes or user impact',
      ],
      suggestedNextSteps: [
        `Explore the ${category} learning resources in Learn & Upskill`,
        'Try another Career Try-Out Lab category to compare how different roles feel',
      ],
      recommendedCategoryNote:
        'Note: This is an exploratory activity designed to help you experience the profession, not a scientifically validated aptitude test.',
    },
    isAiLive: false,
  };
}

export async function chatWithCareerAgent(
  message: string,
  history: Array<{ role: string; content: string }>,
  context: {
    student: StudentRow;
    completedTasks: string[];
    pendingTasks: string[];
    labCategories: string[];
  }
): Promise<{ reply: string; isAiLive: boolean }> {
  const ai = getAiClient();
  const systemContext = `You are Career Compass AI Agent, a supportive, practical personal career companion.
Student Profile:
- Name: ${context.student.name}
- Education Level: ${context.student.education_level}
- Interests: ${context.student.interests}
- Goals: ${context.student.goals}
- Selected Career: ${context.student.selected_career || 'Not selected yet'}
- Completed Roadmap Tasks (${context.completedTasks.length}): ${context.completedTasks.slice(0, 8).join(', ') || 'None yet'}
- Pending Roadmap Tasks (${context.pendingTasks.length}): ${context.pendingTasks.slice(0, 8).join(', ') || 'None yet'}
- Completed Try-Out Lab Categories: ${context.labCategories.join(', ') || 'None yet'}

Always give contextual, actionable advice referencing their actual progress and profile. Keep responses clear and encouraging.`;

  if (ai) {
    try {
      const formattedHistory = history
        .slice(-8)
        .map((h) => `${h.role === 'user' ? 'Student' : 'AI Agent'}: ${h.content}`)
        .join('\n');

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: `${systemContext}\n\nConversation so far:\n${formattedHistory}\nStudent: ${message}\nAI Agent:`,
      });

      if (response.text) {
        return { reply: response.text.trim(), isAiLive: true };
      }
    } catch (err) {
      console.error('Gemini chat error, using fallback:', err);
    }
  }

  const career = context.student.selected_career || 'your chosen career path';
  const nextTask = context.pendingTasks[0];
  let reply = `Hi ${context.student.name}! `;
  if (context.completedTasks.length > 0) {
    reply += `Great job completing ${context.completedTasks.length} task(s) toward **${career}**! `;
  } else {
    reply += `You're currently exploring **${career}**. `;
  }
  if (nextTask) {
    reply += `Your next recommended step on your roadmap is: **"${nextTask}"**. `;
  }
  if (context.labCategories.length === 0) {
    reply += `I also recommend trying a hands-on challenge in the **Career Try-Out Lab** to experience the day-to-day work firsthand.`;
  } else {
    reply += `Since you've already tried ${context.labCategories.join(', ')} in the Try-Out Lab, you can use those insights to guide your weekly learning goals.`;
  }
  reply += `\n\n*(Offline sample response — add your \`GEMINI_API_KEY\` in \`server/.env\` for live Gemini AI conversations.)*`;

  return { reply, isAiLive: false };
}
