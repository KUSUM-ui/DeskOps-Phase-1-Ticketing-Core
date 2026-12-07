import { prisma } from '../src/lib/prisma.js';

const organisationId = '11111111-1111-4111-8111-111111111111';
const residentId = '22222222-2222-4222-8222-222222222222';
const propertyId = '33333333-3333-4333-8333-333333333333';

async function main() {
  if (process.env.DEMO_SEED_CONFIRM !== 'YES') {
    throw new Error('Set DEMO_SEED_CONFIRM=YES to confirm demo seeding.');
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Demo seeding is disabled in production.');
  }

  await prisma.organisation.upsert({
    where: { id: organisationId },
    update: {},
    create: {
      id: organisationId,
      name: 'Greenfield Facilities',
    },
  });

  await prisma.user.upsert({
    where: {
      organisationId_email: {
        organisationId,
        email: 'resident@greenfield.example',
      },
    },
    update: {},
    create: {
      id: residentId,
      organisationId,
      name: 'Demo Resident',
      email: 'resident@greenfield.example',
      role: 'RESIDENT',
    },
  });

  await prisma.property.upsert({
    where: { id: propertyId },
    update: {},
    create: {
      id: propertyId,
      organisationId,
      name: 'Greenfield Apartments',
      address: 'Kathmandu, Nepal',
    },
  });

  const tickets = [
    {
      id: '44444444-4444-4444-8444-444444444441',
      title: 'Water leakage in kitchen',
      description: 'Water is leaking under the kitchen sink.',
      status: 'NEW' as const,
      priority: 'URGENT' as const,
    },
    {
      id: '44444444-4444-4444-8444-444444444442',
      title: 'Air conditioning not working',
      description: 'The air conditioning unit needs inspection.',
      status: 'IN_PROGRESS' as const,
      priority: 'HIGH' as const,
    },
    {
      id: '44444444-4444-4444-8444-444444444443',
      title: 'Hallway light replacement',
      description: 'The hallway light needs to be replaced.',
      status: 'RESOLVED' as const,
      priority: 'NORMAL' as const,
    },
  ];

  for (const ticket of tickets) {
    await prisma.ticket.upsert({
      where: { id: ticket.id },
      update: {},
      create: {
        ...ticket,
        organisationId,
        propertyId,
        createdById: residentId,
      },
    });
  }

  console.log('Demo data seeded successfully.');
  console.log({ organisationId, residentId, propertyId });
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
