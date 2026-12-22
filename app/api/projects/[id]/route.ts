import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const b = await req.json();
  await prisma.task.deleteMany({ where: { projectId: params.id } });
  return NextResponse.json(
    await prisma.project.update({
      where: { id: params.id },
      data: {
        code: b.code,
        name: b.name,
        customer: b.customer || '',
        discipline: b.discipline || null,
        description: b.description || null,
        orderNumber: b.orderNumber || null,
        tasks: { create: (b.tasks || []).filter((t: string) => t.trim()).map((t: string) => ({ name: t })) },
      },
      include: { tasks: true },
    })
  );
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.project.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
