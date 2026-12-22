import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

export async function POST() {
  try {
    // Create default admin
    const existingAdmin = await prisma.user.findUnique({ where: { email: 'admin@company.com' } });
    if (!existingAdmin) {
      const hashed = await bcrypt.hash('admin123', 10);
      await prisma.user.create({ data: { name: 'Admin', email: 'admin@company.com', password: hashed, role: 'ADMIN' } });
    }

    // Create disciplines
    const disciplines = [
      { title: 'Engineering', code: 'ENG', leaderName: 'System' },
      { title: 'Design', code: 'DES', leaderName: 'System' },
    ];
    for (const d of disciplines) {
      await prisma.discipline.upsert({ where: { code: d.code }, update: {}, create: d });
    }

    return NextResponse.json({ success: true, message: 'Admin + disciplines seeded!' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
