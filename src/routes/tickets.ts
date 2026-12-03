import { Router, Request, Response, RequestHandler } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import {
  getTickets,
  getTicketById,
  updateTicket,
} from '../services/ticket.service.js';

export function createTicketRouter(
  authMiddleware: RequestHandler = authenticate
) {
  const router = Router();

  router.use(authMiddleware);

// GET /tickets
router.get('/', async (req: Request, res: Response) => {
  try {
    const tickets = await getTickets(req.user!.organisationId);
    return res.json(tickets);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to fetch tickets' });
  }
});

// GET /tickets/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const ticket = await getTicketById(
      String(req.params.id),
      req.user!.organisationId
    );

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    return res.json(ticket);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to fetch ticket' });
  }
});

// PATCH /tickets/:id
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const { title, description } = req.body;

    if (
      (title !== undefined && typeof title !== 'string') ||
      (description !== undefined && typeof description !== 'string') ||
      (title === undefined && description === undefined)
    ) {
      return res.status(400).json({ message: 'Invalid update data' });
    }

    const ticket = await updateTicket(
      String(req.params.id),
      req.user!.organisationId,
      { title, description }
    );

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    return res.json(ticket);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to update ticket' });
  }
});

  return router;
}