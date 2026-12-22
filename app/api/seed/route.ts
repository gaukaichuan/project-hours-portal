import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export async function POST() {
  try {
    // 1. Create Disciplines (was missing before — this is why the dropdown was empty!)
    const disciplines = [
      { title: 'Engineering', code: 'ENG', leaderName: 'Ali Baba' },
      { title: 'Design', code: 'DES', leaderName: 'Jane Smith' },
      { title: 'Project Management', code: 'PMO', leaderName: 'Sarah Lee' },
      { title: 'Quality Assurance', code: 'QA', leaderName: 'Mike Tan' },
    ];
    for (const d of disciplines) {
      await prisma.discipline.upsert({ where: { code: d.code }, update: {}, create: d });
    }

    // 2. Create Employees (linked to disciplines)
    await prisma.employee.upsert({
      where: { email: 'john@company.com' },
      update: {},
      create: { name: 'John Doe', email: 'john@company.com', department: 'Engineering', disciplineId: (await prisma.discipline.findUnique({ where: { code: 'ENG' } }))!.id },
    });
    await prisma.employee.upsert({
      where: { email: 'jane@company.com' },
      update: {},
      create: { name: 'Jane Smith', email: 'jane@company.com', department: 'Design', disciplineId: (await prisma.discipline.findUnique({ where: { code: 'DES' } }))!.id },
    });

    return NextResponse.json({ success: true, message: 'Disciplines + Employees seeded!' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
