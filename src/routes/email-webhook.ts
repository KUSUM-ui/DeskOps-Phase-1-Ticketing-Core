import { Router, Request, Response } from 'express';
import { timingSafeEqual } from 'node:crypto';
import { processIncomingEmail } from '../services/email-webhook.service.js';

const router = Router();

router.post('/email', async (req: Request, res: Response) => {
  try {
    const expectedSecret = process.env.EMAIL_WEBHOOK_SECRET;
    const providedSecret = req.header('x-webhook-secret');

    if (!expectedSecret || !providedSecret) {
      return res.status(401).json({
        message: 'Unauthorized webhook request',
      });
    }

    const expected = Buffer.from(expectedSecret);
    const provided = Buffer.from(providedSecret);

    if (
      expected.length !== provided.length ||
      !timingSafeEqual(expected, provided)
    ) {
      return res.status(401).json({
        message: 'Unauthorized webhook request',
      });
    }

    const { organisationId, propertyId, from, subject, text } =
      req.body ?? {};

    if (
      typeof organisationId !== 'string' ||
      typeof from !== 'string' ||
      typeof subject !== 'string' ||
      typeof text !== 'string' ||
      !organisationId.trim() ||
      !from.trim() ||
      !subject.trim() ||
      !text.trim() ||
      (propertyId !== undefined && typeof propertyId !== 'string')
    ) {
      return res.status(400).json({
        message: 'Invalid email payload',
      });
    }

    const result = await processIncomingEmail({
      organisationId,
      propertyId,
      from,
      subject,
      text,
    });

    switch (result.type) {
      case 'ticket_created':
        return res.status(201).json(result);

      case 'reply_added':
        return res.status(200).json(result);

      case 'unknown_sender':
        return res.status(404).json({ message: 'Sender not found' });

      case 'ticket_not_found':
        return res.status(404).json({ message: 'Ticket not found' });

      case 'property_required':
        return res.status(400).json({ message: 'Property ID is required' });

      case 'property_not_found':
        return res.status(404).json({ message: 'Property not found' });
    }
  } catch (error) {
    console.error('Email webhook error:', error);

    return res.status(500).json({
      message: 'Failed to process incoming email',
    });
  }
});

export default router;
