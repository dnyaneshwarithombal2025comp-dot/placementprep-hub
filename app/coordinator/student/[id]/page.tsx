import { requireCoordinator } from '@/lib/roleCheck';
import { prisma } from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Link from 'next/link';

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default async function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireCoordinator();
  const { id } = await params;

  const student = await prisma.user.findUnique({
    where: { id, role: 'STUDENT' },
    include: {
      solved: {
        include: {
          question: {
            include: { company: true }
          }
        }
      }
    }
  });

  if (!student) {
    return (
      <>
        <Navbar />
        <div className="container mx-auto p-6">
          <p className="text-red-600">Student not found.</p>
          <Link href="/coordinator" className="text-blue-600">← Back</Link>
        </div>
      </>
    );
  }

  // Group solved questions by company
  const byCompany: Record<string, { id: string; title: string; difficulty: string }[]> = {};
  for (const solved of student.solved) {
    const companyName = solved.question.company.name;
    if (!byCompany[companyName]) byCompany[companyName] = [];
    byCompany[companyName].push({
      id: solved.question.id,
      title: solved.question.title,
      difficulty: solved.question.difficulty
    });
  }

  return (
    <>
      <Navbar />
      <div className="container mx-auto p-6">
        <Link href="/coordinator" className="text-blue-600 hover:underline mb-4 inline-block">
          ← Back to Dashboard
        </Link>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-800">{student.name || 'Student'}</h1>
          <p className="text-gray-600">{student.email}</p>
          <p className="mt-2 text-gray-700">Total solved: {student.solved.length} questions</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Solved Questions by Company</h2>
          {Object.keys(byCompany).length === 0 ? (
            <p className="text-gray-500">No solved questions yet.</p>
          ) : (
            Object.entries(byCompany).map(([companyName, questions]) => (
              <div key={companyName} className="mb-6">
                <h3 className="text-lg font-medium text-gray-800 mb-2">{companyName}</h3>
                <ul className="list-disc list-inside space-y-1">
                  {questions.map((q) => (
                    <li key={q.id} className="text-gray-700">
                      {q.title} – {q.difficulty}
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}