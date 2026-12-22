import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export async function GET() {
  // Fetch all Orders from Deals Tracker (just orderNumber and customer)
  const orders = await prisma.order.findMany({
    include: { customer: true },
    orderBy: { orderNumber: 'asc' },
  });
  return NextResponse.json(orders);
}
