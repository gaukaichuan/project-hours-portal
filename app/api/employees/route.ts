import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    await prisma.employee.findMany({
      include: { discipline: true },   // ✅ read discipline from shared table
      orderBy: { name: 'asc' },
    })
  );
}

export async function POST(req: NextRequest) {
  const b = await req.json();
  const e = await prisma.employee.create({
    data: {
      name: b.name,
      email: b.email,
      department: b.department,
      disciplineId: b.disciplineId || null,  // ✅ store the link
    },
    include: { discipline: true },
  });
  return NextResponse.json(e, { status: 201 });
}
