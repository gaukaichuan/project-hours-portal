import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST() {
  try {
    // 1. Create Employees (No 'role' field in this schema)
    await prisma.employee.create({ data: { name: 'John Doe', email: 'john@company.com', department: 'Engineering', hourlyRate: 50 } });
    await prisma.employee.create({ data: { name: 'Jane Smith', email: 'jane@company.com', department: 'Design', hourlyRate: 45 } });
    await prisma.employee.create({ data: { name: 'Ali Baba', email: 'ali@company.com', department: 'Engineering', hourlyRate: 60 } });

    // 2. Create Projects
    const proj1 = await prisma.project.create({ data: { name: 'Website Redesign', code: 'WEB-001', customer: 'Acme Corp' } });
    const proj2 = await prisma.project.create({ data: { name: 'Mobile App API', code: 'API-002', customer: 'TechStart' } });
    const proj3 = await prisma.project.create({ data: { name: 'Internal CRM', code: 'CRM-003', customer: 'Global Solutions' } });

    // 3. Create Tasks
    await prisma.task.create({ data: { projectId: proj1.id, name: 'Wireframing' } });
    await prisma.task.create({ data: { projectId: proj1.id, name: 'UI Design' } });
    await prisma.task.create({ data: { projectId: proj2.id, name: 'Database Setup' } });
    await prisma.task.create({ data: { projectId: proj2.id, name: 'API Endpoints' } });
    await prisma.task.create({ data: { projectId: proj3.id, name: 'Requirements Gathering' } });

    return NextResponse.json({ success: true, message: 'Sample data loaded!' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
