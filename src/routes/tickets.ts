
import { Router, Request, Response, RequestHandler } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import {
  getTickets,
  getTicketById,
  createTicket,
  updateTicket,
} from '../services/ticket.service.js';

const statuses = [
  'NEW', 'TRIAGED', 'ASSIGNED', 'IN_PROGRESS',
  'ON_HOLD', 'RESOLVED', 'CLOSED',
] as const;

const priorities = ['LOW', 'NORMAL', 'HIGH', 'URGENT'] as const;

export function createTicketRouter(
  authMiddleware: RequestHandler = authenticate
) {
  const router = Router();

  router.use(authMiddleware);

  router.get('/', async (req: Request, res: Response) => {
    try {
      const tickets = await getTickets(req.user!.organisationId);
      return res.json(tickets);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to fetch tickets' });
    }
  });

  router.post('/', async (req: Request, res: Response) => {
    try {
      const { propertyId, title, description, priority } = req.body;

      if (
        typeof propertyId !== 'string' ||
        typeof title !== 'string' || !title.trim() ||
        typeof description !== 'string' || !description.trim() ||
        !priorities.includes(priority)
      ) {
        return res.status(400).json({ message: 'Invalid ticket data' });
      }

      const ticket = await createTicket(
        req.user!.organisationId,
        req.user!.id,
        { propertyId, title: title.trim(), description: description.trim(), priority }
      );

      return res.status(201).json(ticket);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to create ticket' });
    }
  });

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

  router.patch('/:id', async (req: Request, res: Response) => {
    try {
      const { title, description, status, priority } = req.body;

      if (
        (title !== undefined && (typeof title !== 'string' || !title.trim())) ||
        (description !== undefined && (typeof description !== 'string' || !description.trim())) ||
        (status !== undefined && !statuses.includes(status)) ||
        (priority !== undefined && !priorities.includes(priority)) ||
        (title === undefined && description === undefined &&
          status === undefined && priority === undefined)
      ) {
        return res.status(400).json({ message: 'Invalid update data' });
      }

      const ticket = await updateTicket(
        String(req.params.id),
        req.user!.organisationId,
        {
          ...(title !== undefined ? { title: title.trim() } : {}),
          ...(description !== undefined ? { description: description.trim() } : {}),
          ...(status !== undefined ? { status } : {}),
          ...(priority !== undefined ? { priority } : {}),
        }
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
