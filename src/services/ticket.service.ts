
import { prisma } from '../lib/prisma.js';

export async function getTickets(organisationId: string) {
  return prisma.ticket.findMany({
    where: { organisationId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getTicketById(
  ticketId: string,
  organisationId: string
) {
  return prisma.ticket.findFirst({
    where: { id: ticketId, organisationId },
  });
}

export async function createTicket(
  organisationId: string,
  createdById: string,
  data: {
    propertyId: string;
    title: string;
    description: string;
    priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  }
) {
  return prisma.ticket.create({
    data: {
      ...data,
      organisationId,
      createdById,
    },
  });
}

export async function updateTicket(
  ticketId: string,
  organisationId: string,
  data: {
    title?: string;
    description?: string;
    status?: 'NEW' | 'TRIAGED' | 'ASSIGNED' | 'IN_PROGRESS' | 'ON_HOLD' | 'RESOLVED' | 'CLOSED';
    priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  }
) {
  const result = await prisma.ticket.updateMany({
    where: { id: ticketId, organisationId },
    data: {
      ...data,
      ...(data.status === 'RESOLVED' ? { resolvedAt: new Date() } : {}),
      ...(data.status === 'CLOSED' ? { closedAt: new Date() } : {}),
    },
  });

  if (result.count === 0) return null;

  return getTicketById(ticketId, organisationId);
}
