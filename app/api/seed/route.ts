import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export async function POST() {
  try {
    // 1. Create Disciplines (Safe to run multiple times)
    const disciplines = [
      { title: 'Engineering', code: 'ENG', leaderName: 'Ali Baba' },
      { title: 'Design', code: 'DES', leaderName: 'Jane Smith' },
      { title: 'Project Management', code: 'PMO', leaderName: 'Sarah Lee' },
      { title: 'Quality Assurance', code: 'QA', leaderName: 'Mike Tan' },
    ];

    for (const d of disciplines) {
      await prisma.discipline.upsert({
        where: { code: d.code }, // Check if this code exists
        update: {},              // If exists, do nothing
        create: d,               // If not exists, create it
      });
    }

    // 2. Create Employees (Safe to run multiple times)
    const engDisc = await prisma.discipline.findUnique({ where: { code: 'ENG' } });
    const desDisc = await prisma.discipline.findUnique({ where: { code: 'DES' } });

    const employees = [
      { name: 'John Doe', email: 'john@company.com', department: 'Engineering', disciplineId: engDisc?.id || null },
      { name: 'Jane Smith', email: 'jane@company.com', department: 'Design', disciplineId: desDisc?.id || null },
      { name: 'Ali Baba', email: 'ali@company.com', department: 'Engineering', disciplineId: engDisc?.id || null },
    ];

    for (const e of employees) {
      await prisma.employee.upsert({
        where: { email: e.email }, // Check if this email exists
        update: {},                // If exists, do nothing
        create: e,                 // If not exists, create it
      });
    }

    return NextResponse.json({ success: true, message: 'Data synced safely!' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
