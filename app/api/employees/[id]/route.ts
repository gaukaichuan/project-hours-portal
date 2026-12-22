import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// ✅ GET: Fetch single employee
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const e = await prisma.employee.findUnique({
      where: { id: params.id },
      include: { discipline: true },
    });
    if (!e) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(e);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch employee' }, { status: 500 });
  }
}

// ✅ PUT: Update employee
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const b = await req.json();
    const e = await prisma.employee.update({
      where: { id: params.id },
      data: {
        name: b.name,
        email: b.email,
        department: b.department,
        disciplineId: b.disciplineId || null,
      },
      include: { discipline: true },
    });
    return NextResponse.json(e);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update employee' }, { status: 500 });
  }
}

// ✅ DELETE: Delete employee
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.employee.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete employee' }, { status: 500 });
  }
}
