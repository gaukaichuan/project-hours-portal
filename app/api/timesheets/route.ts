import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const employeeId = sp.get('employeeId');
  const weekStart = sp.get('weekStart');
  if (!employeeId || !weekStart) return NextResponse.json(null);
  const ts = await prisma.timesheet.findFirst({ where: { employeeId, weekStart: new Date(weekStart) }, include: { entries: true } });
  return NextResponse.json(ts);
}

export async function POST(req: NextRequest) {
  const b = await req.json();
  const weekStart = new Date(b.weekStart);
  const cleanEntries = (b.entries || []).filter((e: any) => Number(e.hours) > 0);
  const existing = await prisma.timesheet.findFirst({ where: { employeeId: b.employeeId, weekStart } });
  if (existing) {
    await prisma.timeEntry.deleteMany({ where: { timesheetId: existing.id } });
    const ts = await prisma.timesheet.update({
      where: { id: existing.id },
      data: { status: b.status || 'DRAFT', entries: { create: cleanEntries.map((e: any) => ({ projectId: e.projectId, taskId: e.taskId || null, date: new Date(e.date), hours: Number(e.hours) })) } },
      include: { entries: true },
    });
    return NextResponse.json(ts);
  }
  const ts = await prisma.timesheet.create({
    data: { employeeId: b.employeeId, weekStart, status: b.status || 'DRAFT', entries: { create: cleanEntries.map((e: any) => ({ projectId: e.projectId, taskId: e.taskId || null, date: new Date(e.date), hours: Number(e.hours) })) } },
    include: { entries: true },
  });
  return NextResponse.json(ts, { status: 201 });
}
