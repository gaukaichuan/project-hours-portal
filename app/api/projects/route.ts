import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

// GET: Fetch all projects (orders from Deals Tracker + configured tasks)
export async function GET() {
  try {
    // 1. Fetch all Orders from Deals Tracker
    const orders = await prisma.order.findMany({
      include: { customer: true, discipline: true },
      orderBy: { orderNumber: 'asc' },
    });

    // 2. Fetch configured Project details (tasks, etc.)
    const projects = await prisma.project.findMany({
      include: { tasks: true },
    });

    // 3. Merge them: Use Order as the base, attach tasks if configured
    const result = orders.map(order => {
      const config = projects.find(p => p.orderNumber === order.orderNumber);
      return {
        id: order.id,
        code: order.orderNumber || 'N/A',
        name: order.description || `Order ${order.orderNumber}`,
        customer: order.customer?.companyName || '',
        discipline: order.discipline?.title || config?.discipline || '',
        tasks: config?.tasks || [],
      };
    });

    console.log('Projects fetched:', result.length);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}

// POST: Configure project details (tasks, discipline, etc.)
export async function POST(req: NextRequest) {
  const b = await req.json();
  const orderNumber = b.orderNumber;
  const taskNames = (b.tasks || '').split('\n').map((t: string) => t.trim()).filter(Boolean);

  const existing = await prisma.project.findUnique({ where: { code: orderNumber } });

  if (existing) {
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
