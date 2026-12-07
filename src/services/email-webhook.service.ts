import { prisma } from '../lib/prisma.js';

interface IncomingEmail {
  organisationId: string;
  propertyId?: string;
  from: string;
  subject: string;
  text: string;
}

export async function processIncomingEmail(email: IncomingEmail) {
  const organisationId = email.organisationId;
  const senderEmail = email.from.trim().toLowerCase();
  const subject = email.subject.trim();
  const body = email.text.trim();

  // Check whether this email is a reply to an existing ticket.
  const replyMatch = subject.match(
    /\[ticket:([0-9a-fA-F-]{36})\]/i
  );

  // Find the sender within the specified organisation.
  const sender = await prisma.user.findFirst({
    where: {
      organisationId,
      email: senderEmail,
    },
  });

  if (!sender) {
    return { type: 'unknown_sender' as const };
  }

  if (replyMatch) {
    const ticketId = replyMatch[1];

    const ticket = await prisma.ticket.findFirst({
      where: {
        id: ticketId,
        organisationId,
      },
    });

    if (!ticket) {
      return { type: 'ticket_not_found' as const };
    }

    const comment = await prisma.comment.create({
      data: {
        organisationId,
        ticketId,
        authorId: sender.id,
        body,
        visibility: 'PUBLIC',
      },
    });

    return {
      type: 'reply_added' as const,
      comment,
      ticketId,
    };
  }

  if (!email.propertyId) {
    return { type: 'property_required' as const };
  }

  const property = await prisma.property.findFirst({
    where: {
      id: email.propertyId,
      organisationId,
    },
  });

  if (!property) {
    return { type: 'property_not_found' as const };
  }

  const ticket = await prisma.ticket.create({
    data: {
      organisationId,
      propertyId: property.id,
      createdById: sender.id,
      title: subject,
      description: body,
    },
  });

  return {
    type: 'ticket_created' as const,
    ticket,
  };
}
