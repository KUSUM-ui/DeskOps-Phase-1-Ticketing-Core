import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

const router = Router();

const DEMO_ORGANISATION_ID =
  '11111111-1111-4111-8111-111111111111';

const DEMO_TICKET_IDS = [
  '44444444-4444-4444-8444-444444444441',
  '44444444-4444-4444-8444-444444444442',
  '44444444-4444-4444-8444-444444444443',
];

router.get('/tickets', async (_req, res) => {
  try {
    const tickets = await prisma.ticket.findMany({
      where: {
        organisationId: DEMO_ORGANISATION_ID,
        id: { in: DEMO_TICKET_IDS },
      },
      select: {
        title: true,
        description: true,
        status: true,
        priority: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return res.json(tickets);
  } catch (error) {
    console.error('Demo tickets error:', error);
    return res.status(500).json({
      message: 'Unable to load demo tickets',
    });
  }
});

export default router;
