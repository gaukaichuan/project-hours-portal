import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

// ✅ GET: Fetch all employees with their discipline
export async function GET() {
  try {
    const employees = await prisma.employee.findMany({
      include: { discipline: true },
      orderBy: { name: 'asc' },
    });
    console.log('Employees fetched:', employees.length);
    return NextResponse.json(employees);
  } catch (error) {
    console.error('Error fetching employees:', error);
    return NextResponse.json({ error: 'Failed to fetch employees' }, { status: 500 });
  }
}

// ✅ POST: Create a new employee
export async function POST(req: NextRequest) {
  try {
    const b = await req.json();
    const e = await prisma.employee.create({
      data: {
        name: b.name,
        email: b.email,
        department: b.department,
        disciplineId: b.disciplineId || null,
      },
      include: { discipline: true },
    });
    return NextResponse.json(e, { status: 201 });
  } catch (error) {
    console.error('Error creating employee:', error);
    return NextResponse.json({ error: 'Failed to create employee' }, { status: 500 });
  }
}
