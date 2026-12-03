import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../index.js';

describe('Career Compass API', () => {
  let studentId = '';

  it('creates a student profile and retrieves it', async () => {
    const res = await request(app).post('/api/students').send({
      name: 'Test Student',
      email: 'test@example.com',
      educationLevel: 'College Student',
      interests: 'Web development and UI design',
      goals: 'Become a frontend engineer',
    });
    expect(res.status).toBe(201);
    expect(res.body.student.name).toBe('Test Student');
    studentId = res.body.student.id;

    const getRes = await request(app).get(`/api/students/${studentId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.student.id).toBe(studentId);
  });

  it('processes career discovery assessment and returns 3 recommendations', async () => {
    const res = await request(app).post('/api/assessments').send({
      studentId,
      answers: {
        interests: 'coding websites and designing interfaces',
        favoriteSubjects: 'Computer Science',
        strengths: 'logical thinking and creativity',
        technicalSkills: 'HTML, CSS',
        nonTechnicalSkills: 'teamwork',
        workingStyle: 'collaborative',
        careerGoals: 'build web apps',
      },
    });
    expect(res.status).toBe(201);
    expect(res.body.recommendations).toHaveLength(3);
  });

  it('selects a career, generates a roadmap, and toggles a task', async () => {
    const selectRes = await request(app)
      .post(`/api/students/${studentId}/select-career`)
      .send({ careerTitle: 'Web Development' });
    expect(selectRes.status).toBe(201);
    expect(selectRes.body.roadmap.stages.length).toBeGreaterThan(0);

    const firstTaskId = selectRes.body.roadmap.stages[0].tasks[0].id;
    const toggleRes = await request(app)
      .patch(`/api/roadmaps/${studentId}/tasks`)
      .send({ taskId: firstTaskId, completed: true });
    expect(toggleRes.status).toBe(200);
    expect(toggleRes.body.stages[0].tasks[0].completed).toBe(true);
  });

  it('evaluates a Career Try-Out Lab submission', async () => {
    const res = await request(app).post('/api/lab/submit').send({
      studentId,
      category: 'Software Developer',
      challengeTitle: 'Debug & Optimize a Student Grade Filter',
      submission: 'Filter scores >= 50, sum them, divide by count, and return 0 if count is 0.',
    });
    expect(res.status).toBe(201);
    expect(res.body.report.strengthsDemonstrated.length).toBeGreaterThan(0);
  });

  it('responds contextually from AI Career Agent', async () => {
    const res = await request(app).post('/api/agent/chat').send({
      studentId,
      message: 'What should I learn next?',
    });
    expect(res.status).toBe(201);
    expect(res.body.role).toBe('assistant');
    expect(res.body.content).toContain('Web Development');
  });
});
