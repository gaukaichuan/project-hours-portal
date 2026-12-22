import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export async function GET() {
  // Fetch all Orders from the shared database and present them as "Projects"
  const orders = await prisma.order.findMany({
    include: {
      customer: true,
      discipline: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  // Map Orders to the "Project" format the Timesheet portal expects
  const projects = orders.map(order => ({
    id: order.id,
    code: order.orderNumber || 'N/A',
    name: order.description || `Order ${order.orderNumber}`,
    customer: order.customer?.companyName || 'Unknown',
    discipline: order.discipline?.title || 'Unassigned',
    totalValue: order.totalValue,
    status: order.closedDate ? 'Closed' : 'Open',
  }));

  return NextResponse.json(projects);
}
