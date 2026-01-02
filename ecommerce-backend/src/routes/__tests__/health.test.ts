import request from 'supertest';
import { createApp } from '../../app.js';

test('health works', async () => {
  const app = createApp();
  const res = await request(app).get('/health');
  expect(res.status).toBe(200);
  expect(res.body.ok).toBe(true);
});
