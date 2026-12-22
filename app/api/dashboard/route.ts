import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export async function GET() {
  const [employeeCount, projectCount, entries, pendingCount] = await Promise.all([
    prisma.employee.count(), prisma.project.count(),
    prisma.timeEntry.findMany({ include: { project: true } }),
    prisma.timesheet.count({ where: { status: 'SUBMITTED' } }),
  ]);
  const totalHours = entries.reduce((s, e) => s + Number(e.hours || 0), 0);
  const byProject: Record<string, { code: string; name: string; hours: number }> = {};
  entries.forEach(e => {
    const k = e.project?.code || 'Unknown';
    if (!byProject[k]) byProject[k] = { code: k, name: e.project?.name || '', hours: 0 };
    byProject[k].hours += Number(e.hours || 0);
  });
  const projectHours = Object.values(byProject).sort((a, b) => b.hours - a.hours);
  return NextResponse.json({
    employeeCount, projectCount, pendingCount,
    totalHours: Math.round(totalHours),
    projectHours: projectHours.map(p => ({ ...p, hours: Math.round(p.hours) })),
    maxProjectHours: Math.max(1, ...projectHours.map(p => p.hours)),
  });
}
