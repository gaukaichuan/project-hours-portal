import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const b = await req.json();
  return NextResponse.json(
    await prisma.employee.update({
      where: { id: params.id },
      data: {
        name: b.name,
        email: b.email,
        department: b.department,
        disciplineId: b.disciplineId || null,  // ✅
      },
      include: { discipline: true },
    })
  );
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.employee.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
