import { prisma } from '../lib/prisma.js';

export async function getTickets(organisationId: string) {
  return prisma.ticket.findMany({
    where: {
      organisationId,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function getTicketById(
  ticketId: string,
  organisationId: string
) {
  return prisma.ticket.findFirst({
    where: {
      id: ticketId,
      organisationId,
    },
  });
}

export async function updateTicket(
  ticketId: string,
  organisationId: string,
  data: {
    title?: string;
    description?: string;
  }
) {
  const result = await prisma.ticket.updateMany({
    where: {
      id: ticketId,
      organisationId,
    },
    data,
  });

  if (result.count === 0) {
    return null;
  }

  return getTicketById(ticketId, organisationId);
}