import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export async function GET() {
  // Fetch all projects (which represent configured orders)
  const projects = await prisma.project.findMany({
    include: { tasks: true },
    orderBy: { code: 'asc' },
  });
  return NextResponse.json(projects);
}

export async function POST(req: NextRequest) {
  const b = await req.json();
  const orderNumber = b.orderNumber;
  
  // Check if a project already exists for this Order Number
  const existing = await prisma.project.findUnique({ where: { code: orderNumber } });

  const taskNames = (b.tasks || '').split('\n').map((t: string) => t.trim()).filter(Boolean);

  if (existing) {
    // Update existing project details and replace tasks
    await prisma.task.deleteMany({ where: { projectId: existing.id } });
    const updated = await prisma.project.update({
      where: { id: existing.id },
      data: {
        discipline: b.discipline || null,
        description: b.description || null,
        tasks: { create: taskNames.map((name: string) => ({ name })) },
      },
      include: { tasks: true },
    });
    return NextResponse.json(updated);
  } else {
    // Create a new project linked to this Order Number
    const created = await prisma.project.create({
      data: {
        code: orderNumber,
        name: b.customerName || orderNumber,
        customer: b.customerName || '',
        discipline: b.discipline || null,
        description: b.description || null,
        orderNumber: orderNumber,
        tasks: { create: taskNames.map((name: string) => ({ name })) },
      },
      include: { tasks: true },
    });
    return NextResponse.json(created, { status: 201 });
  }
}
