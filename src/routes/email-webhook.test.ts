import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';

const { serviceMock } = vi.hoisted(() => ({
  serviceMock: {
    processIncomingEmail: vi.fn(),
  },
}));

vi.mock('../services/email-webhook.service.js', () => serviceMock);

import { createApp } from '../app.js';

const app = createApp();

describe('Email webhook endpoint', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('EMAIL_WEBHOOK_SECRET', 'test-secret');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('rejects requests with an incorrect secret', async () => {
    const response = await request(app)
      .post('/webhooks/email')
      .set('x-webhook-secret', 'wrong-secret')
      .send({});

    expect(response.status).toBe(401);
  });

  it('rejects an invalid email payload', async () => {
    const response = await request(app)
      .post('/webhooks/email')
      .set('x-webhook-secret', 'test-secret')
      .send({ from: 'resident@example.com' });

    expect(response.status).toBe(400);
    expect(serviceMock.processIncomingEmail).not.toHaveBeenCalled();
  });

  it('accepts a valid email and returns 201 when a ticket is created', async () => {
    serviceMock.processIncomingEmail.mockResolvedValue({
      type: 'ticket_created',
      ticket: {
        id: 'ticket-a',
        title: 'Water leakage',
      },
    });

    const response = await request(app)
      .post('/webhooks/email')
      .set('x-webhook-secret', 'test-secret')
      .send({
        organisationId: 'org-a',
        propertyId: 'property-a',
        from: 'resident@example.com',
        subject: 'Water leakage',
        text: 'There is a leak under the kitchen sink.',
      });

    expect(response.status).toBe(201);
    expect(response.body.type).toBe('ticket_created');
    expect(serviceMock.processIncomingEmail).toHaveBeenCalled();
  });
});
