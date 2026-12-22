import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await prisma.employee.findMany({ orderBy: { name: 'asc' } }));
}
export async function POST(req: NextRequest) {
  const b = await req.json();
  const e = await prisma.employee.create({ data: { name: b.name, email: b.email, department: b.department, hourlyRate: parseFloat(b.hourlyRate) || 0 } });
  return NextResponse.json(e, { status: 201 });
}
