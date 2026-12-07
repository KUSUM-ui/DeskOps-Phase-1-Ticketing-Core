import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import type { RequestHandler } from 'express';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    ticket: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      updateMany: vi.fn(),
    },
  },
}));

vi.mock('../lib/prisma.js', () => ({
  prisma: prismaMock,
}));

import { createApp } from '../app.js';

const organisationAAuth: RequestHandler = (req, res, next) => {
  req.user = {
    id: 'user-a',
    organisationId: 'org-a',
    role: 'ADMIN',
  };
  next();
};

const app = createApp(organisationAAuth);

describe('Organisation tenant isolation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('only fetches tickets belonging to Organisation A', async () => {
    prismaMock.ticket.findMany.mockResolvedValue([
      { id: 'ticket-a', organisationId: 'org-a' },
    ]);

    const response = await request(app).get('/tickets');

    expect(response.status).toBe(200);
    expect(prismaMock.ticket.findMany).toHaveBeenCalledWith({
      where: { organisationId: 'org-a' },
      orderBy: { createdAt: 'desc' },
    });
    expect(response.body).toHaveLength(1);
    expect(response.body[0].organisationId).toBe('org-a');
  });

  it('does not allow Organisation A to access Organisation B tickets', async () => {
    prismaMock.ticket.findFirst.mockResolvedValue(null);

    const response = await request(app).get('/tickets/ticket-b');

    expect(response.status).toBe(404);
    expect(prismaMock.ticket.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'ticket-b',
        organisationId: 'org-a',
      },
    });
  });

  it('does not allow Organisation A to update Organisation B tickets', async () => {
    prismaMock.ticket.updateMany.mockResolvedValue({ count: 0 });

    const response = await request(app)
      .patch('/tickets/ticket-b')
      .send({ title: 'Updated title' });

    expect(response.status).toBe(404);
    expect(prismaMock.ticket.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'ticket-b',
        organisationId: 'org-a',
      },
      data: { title: 'Updated title', description: undefined },
    });
  });
});
