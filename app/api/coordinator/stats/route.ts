import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  const students = await prisma.user.findMany({
    where: { role: 'STUDENT' },
    include: { solved: { include: { question: { include: { company: true } } } } }
  });

  const companies = await prisma.company.findMany({ include: { questions: true } });

  const studentChart = students.map(s => ({
    name: s.name || s.email.split('@')[0],
    solved: s.solved.length
  }));

  const companyCounts: Record<string, number> = {};
  for (const s of students) {
    for (const sol of s.solved) {
      const cname = sol.question.company.name;
      companyCounts[cname] = (companyCounts[cname] || 0) + 1;
    }
  }
  const companyChart = Object.entries(companyCounts).map(([name, count]) => ({ name, count }));

  const stats = {
    students: students.length,
    solvedTotal: students.reduce((acc, s) => acc + s.solved.length, 0),
    companies: companies.length
  };

  // ✅ Return a clean students list for the table – solved as a number, not object
  const studentsList = students.map(s => ({
    id: s.id,
    name: s.name,
    email: s.email,
    solved: s.solved.length
  }));

  return NextResponse.json({ stats, studentChart, companyChart, students: studentsList });
}