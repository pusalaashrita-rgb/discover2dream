import { Router } from 'express';
import crypto from 'node:crypto';
import { db, type StudentRow } from '../db/database.js';
import {
  generateCareerRecommendations,
  generateCareerRoadmap,
  evaluateLabChallenge,
  chatWithCareerAgent,
  type RoadmapStage,
} from '../services/gemini.js';
import { getResourcesForCareer } from '../data/resources.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  });
});

// Create student profile
apiRouter.post('/students', (req, res) => {
  const { name, email, educationLevel, interests, goals } = req.body;
  if (!name || !educationLevel || !interests || !goals) {
    res.status(400).json({ error: 'name, educationLevel, interests, and goals are required.' });
    return;
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO students (id, name, email, education_level, interests, goals, selected_career, created_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL, ?)`
  ).run(id, String(name).trim(), email ? String(email).trim() : null, String(educationLevel), String(interests), String(goals), createdAt);

  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
  res.status(201).json({ student });
});

// Get student profile + latest assessment + roadmap + lab submissions
apiRouter.get('/students/:id', (req, res) => {
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id) as StudentRow | undefined;
  if (!student) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }

  const assessment = db
    .prepare('SELECT * FROM assessments WHERE student_id = ? ORDER BY created_at DESC LIMIT 1')
    .get(student.id) as { recommendations_json: string; is_ai_live: number; created_at: string } | undefined;

  const roadmap = db
    .prepare('SELECT * FROM roadmaps WHERE student_id = ? ORDER BY created_at DESC LIMIT 1')
    .get(student.id) as { career_title: string; stages_json: string; is_ai_live: number; created_at: string } | undefined;

  const labSubmissions = db
    .prepare('SELECT * FROM lab_submissions WHERE student_id = ? ORDER BY created_at DESC')
    .all(student.id) as Array<{ id: string; category: string; challenge_title: string; report_json: string; is_ai_live: number; created_at: string }>;

  res.json({
    student,
    assessment: assessment
      ? {
          recommendations: JSON.parse(assessment.recommendations_json),
          isAiLive: Boolean(assessment.is_ai_live),
          createdAt: assessment.created_at,
        }
      : null,
    roadmap: roadmap
      ? {
          careerTitle: roadmap.career_title,
          stages: JSON.parse(roadmap.stages_json),
          isAiLive: Boolean(roadmap.is_ai_live),
          createdAt: roadmap.created_at,
        }
      : null,
    labSubmissions: labSubmissions.map((l) => ({
      id: l.id,
      category: l.category,
      challengeTitle: l.challenge_title,
      report: JSON.parse(l.report_json),
      isAiLive: Boolean(l.is_ai_live),
      createdAt: l.created_at,
    })),
  });
});

// Update student profile
apiRouter.put('/students/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id) as StudentRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }

  const { name, email, educationLevel, interests, goals } = req.body;
  db.prepare(
    `UPDATE students SET name = ?, email = ?, education_level = ?, interests = ?, goals = ? WHERE id = ?`
  ).run(
    name ?? existing.name,
    email !== undefined ? email : existing.email,
    educationLevel ?? existing.education_level,
    interests ?? existing.interests,
    goals ?? existing.goals,
    existing.id
  );

  const updated = db.prepare('SELECT * FROM students WHERE id = ?').get(existing.id);
  res.json({ student: updated });
});

// Submit career discovery assessment
apiRouter.post('/assessments', async (req, res) => {
  const { studentId, answers } = req.body;
  if (!studentId || !answers) {
    res.status(400).json({ error: 'studentId and answers are required.' });
    return;
  }

  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId) as StudentRow | undefined;
  if (!student) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }

  const { recommendations, isAiLive } = await generateCareerRecommendations(answers, student);
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  db.prepare(
    `INSERT INTO assessments (id, student_id, answers_json, recommendations_json, is_ai_live, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, student.id, JSON.stringify(answers), JSON.stringify(recommendations), isAiLive ? 1 : 0, createdAt);

  res.status(201).json({ id, recommendations, isAiLive, createdAt });
});

// Select career & generate roadmap
apiRouter.post('/students/:id/select-career', async (req, res) => {
  const { careerTitle } = req.body;
  if (!careerTitle) {
    res.status(400).json({ error: 'careerTitle is required.' });
    return;
  }

  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id) as StudentRow | undefined;
  if (!student) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }

  db.prepare('UPDATE students SET selected_career = ? WHERE id = ?').run(String(careerTitle), student.id);

  const { stages, isAiLive } = await generateCareerRoadmap(String(careerTitle), student);
  const roadmapId = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  db.prepare(
    `INSERT INTO roadmaps (id, student_id, career_title, stages_json, is_ai_live, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(roadmapId, student.id, String(careerTitle), JSON.stringify(stages), isAiLive ? 1 : 0, createdAt);

  res.status(201).json({
    selectedCareer: String(careerTitle),
    roadmap: { id: roadmapId, careerTitle: String(careerTitle), stages, isAiLive, createdAt },
  });
});

// Toggle roadmap task completion
apiRouter.patch('/roadmaps/:studentId/tasks', (req, res) => {
  const { taskId, completed } = req.body;
  if (!taskId || typeof completed !== 'boolean') {
    res.status(400).json({ error: 'taskId and boolean completed are required.' });
    return;
  }

  const roadmap = db
    .prepare('SELECT * FROM roadmaps WHERE student_id = ? ORDER BY created_at DESC LIMIT 1')
    .get(req.params.studentId) as { id: string; stages_json: string; career_title: string; is_ai_live: number; created_at: string } | undefined;

  if (!roadmap) {
    res.status(404).json({ error: 'Roadmap not found.' });
    return;
  }

  const stages = JSON.parse(roadmap.stages_json) as RoadmapStage[];
  let found = false;
  for (const stage of stages) {
    for (const task of stage.tasks) {
      if (task.id === taskId) {
        task.completed = completed;
        found = true;
      }
    }
  }

  if (!found) {
    res.status(404).json({ error: 'Task not found.' });
    return;
  }

  db.prepare('UPDATE roadmaps SET stages_json = ? WHERE id = ?').run(JSON.stringify(stages), roadmap.id);

  res.json({
    careerTitle: roadmap.career_title,
    stages,
    isAiLive: Boolean(roadmap.is_ai_live),
    createdAt: roadmap.created_at,
  });
});

// Learning resources for a career
apiRouter.get('/resources/:careerTitle', (req, res) => {
  const resources = getResourcesForCareer(decodeURIComponent(req.params.careerTitle));
  res.json({ resources });
});

// Submit Career Try-Out Lab challenge
apiRouter.post('/lab/submit', async (req, res) => {
  const { studentId, category, challengeTitle, submission } = req.body;
  if (!studentId || !category || !challengeTitle || !submission) {
    res.status(400).json({ error: 'studentId, category, challengeTitle, and submission are required.' });
    return;
  }

  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId) as StudentRow | undefined;
  if (!student) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }

  const { report, isAiLive } = await evaluateLabChallenge(category, challengeTitle, submission, student);
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  db.prepare(
    `INSERT INTO lab_submissions (id, student_id, category, challenge_title, submission_text, report_json, is_ai_live, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, student.id, category, challengeTitle, submission, JSON.stringify(report), isAiLive ? 1 : 0, createdAt);

  res.status(201).json({ id, category, challengeTitle, report, isAiLive, createdAt });
});

// Get AI Career Agent chat history
apiRouter.get('/agent/:studentId', (req, res) => {
  const messages = db
    .prepare('SELECT id, role, content, is_ai_live, created_at FROM chat_messages WHERE student_id = ? ORDER BY created_at ASC')
    .all(req.params.studentId);
  res.json({ messages });
});

// Send message to AI Career Agent
apiRouter.post('/agent/chat', async (req, res) => {
  const { studentId, message } = req.body;
  if (!studentId || !message) {
    res.status(400).json({ error: 'studentId and message are required.' });
    return;
  }

  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(studentId) as StudentRow | undefined;
  if (!student) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }

  const history = db
    .prepare('SELECT role, content FROM chat_messages WHERE student_id = ? ORDER BY created_at ASC')
    .all(student.id) as Array<{ role: string; content: string }>;

  const roadmap = db
    .prepare('SELECT stages_json FROM roadmaps WHERE student_id = ? ORDER BY created_at DESC LIMIT 1')
    .get(student.id) as { stages_json: string } | undefined;

  const completedTasks: string[] = [];
  const pendingTasks: string[] = [];
  if (roadmap) {
    const stages = JSON.parse(roadmap.stages_json) as RoadmapStage[];
    for (const s of stages) {
      for (const t of s.tasks) {
        if (t.completed) completedTasks.push(t.title);
        else pendingTasks.push(t.title);
      }
    }
  }

  const labRows = db
    .prepare('SELECT DISTINCT category FROM lab_submissions WHERE student_id = ?')
    .all(student.id) as Array<{ category: string }>;

  const { reply, isAiLive } = await chatWithCareerAgent(String(message), history, {
    student,
    completedTasks,
    pendingTasks,
    labCategories: labRows.map((r) => r.category),
  });

  const now = new Date().toISOString();
  db.prepare('INSERT INTO chat_messages (id, student_id, role, content, is_ai_live, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(
    crypto.randomUUID(),
    student.id,
    'user',
    String(message),
    1,
    now
  );

  const assistantId = crypto.randomUUID();
  const replyTime = new Date(Date.now() + 1).toISOString();
  db.prepare('INSERT INTO chat_messages (id, student_id, role, content, is_ai_live, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(
    assistantId,
    student.id,
    'assistant',
    reply,
    isAiLive ? 1 : 0,
    replyTime
  );

  res.status(201).json({
    id: assistantId,
    role: 'assistant',
    content: reply,
    isAiLive,
    createdAt: replyTime,
  });
});
