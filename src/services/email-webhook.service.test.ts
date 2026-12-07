import { describe, it, expect, vi, beforeEach } from 'vitest';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    user: {
      findFirst: vi.fn(),
    },
    property: {
      findFirst: vi.fn(),
    },
    ticket: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    comment: {
      create: vi.fn(),
    },
  },
}));

vi.mock('../lib/prisma.js', () => ({
  prisma: prismaMock,
}));

import { processIncomingEmail } from './email-webhook.service.js';

describe('Email-to-ticket service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a ticket from a new incoming email', async () => {
    prismaMock.user.findFirst.mockResolvedValue({
      id: 'user-a',
      organisationId: 'org-a',
      email: 'resident@example.com',
    });

    prismaMock.property.findFirst.mockResolvedValue({
      id: 'property-a',
      organisationId: 'org-a',
    });

    prismaMock.ticket.create.mockResolvedValue({
      id: 'ticket-a',
      organisationId: 'org-a',
      title: 'Water leakage',
    });

    const result = await processIncomingEmail({
      organisationId: 'org-a',
      propertyId: 'property-a',
      from: 'resident@example.com',
      subject: 'Water leakage',
      text: 'There is a leak under the kitchen sink.',
    });

    expect(prismaMock.user.findFirst).toHaveBeenCalledWith({
      where: {
        organisationId: 'org-a',
        email: 'resident@example.com',
      },
    });

    expect(prismaMock.property.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'property-a',
        organisationId: 'org-a',
      },
    });

    expect(prismaMock.ticket.create).toHaveBeenCalledWith({
      data: {
        organisationId: 'org-a',
        propertyId: 'property-a',
        createdById: 'user-a',
        title: 'Water leakage',
        description: 'There is a leak under the kitchen sink.',
      },
    });

    expect(result.type).toBe('ticket_created');
  });

  it('adds a public comment when an incoming email is a ticket reply', async () => {
    const ticketId = '123e4567-e89b-12d3-a456-426614174000';

    prismaMock.user.findFirst.mockResolvedValue({
      id: 'user-a',
      organisationId: 'org-a',
      email: 'resident@example.com',
    });

    prismaMock.ticket.findFirst.mockResolvedValue({
      id: ticketId,
      organisationId: 'org-a',
    });

    prismaMock.comment.create.mockResolvedValue({
      id: 'comment-a',
      ticketId,
      body: 'The issue is still happening.',
      visibility: 'PUBLIC',
    });

    const result = await processIncomingEmail({
      organisationId: 'org-a',
      from: 'resident@example.com',
      subject: `Re: [ticket:${ticketId}] Water leakage`,
      text: 'The issue is still happening.',
    });

    expect(prismaMock.ticket.findFirst).toHaveBeenCalledWith({
      where: {
        id: ticketId,
        organisationId: 'org-a',
      },
    });

    expect(prismaMock.comment.create).toHaveBeenCalledWith({
      data: {
        organisationId: 'org-a',
        ticketId,
        authorId: 'user-a',
        body: 'The issue is still happening.',
        visibility: 'PUBLIC',
      },
    });

    expect(result.type).toBe('reply_added');
  });
});
