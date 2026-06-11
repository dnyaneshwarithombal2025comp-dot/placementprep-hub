import { requireCoordinator } from '@/lib/roleCheck';
import { prisma } from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Link from 'next/link';

function formatDate(date: Date | string) {
  const d = new Date(date);
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export default async function CoordinatorInterviews() {
  await requireCoordinator();

  const requests = await prisma.mockInterview.findMany({
    where: { status: 'REQUESTED' },
    include: { student: true },
    orderBy: { scheduledAt: 'asc' },
  });

  const scheduled = await prisma.mockInterview.findMany({
    where: { status: 'SCHEDULED' },
    include: { student: true, coordinator: true },
    orderBy: { scheduledAt: 'asc' },
  });

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Interview Requests</h1>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Pending Requests */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="px-6 py-4 bg-yellow-50 border-b border-yellow-200">
                <h2 className="text-xl font-semibold text-gray-800">⏳ Pending Requests ({requests.length})</h2>
              </div>
              <div className="p-6 max-h-96 overflow-y-auto">
                {requests.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No pending requests.</p>
                ) : (
                  <ul className="space-y-4">
                    {requests.map((req) => (
                      <li key={req.id} className="border-b pb-3">
                        <p className="font-semibold text-gray-800">{req.student.name || req.student.email}</p>
                        <p className="text-sm text-gray-600">Requested: {formatDate(req.scheduledAt)}</p>
                        {req.notes && <p className="text-sm text-gray-500 mt-1 italic">"{req.notes}"</p>}
                        <Link
                          href={`/coordinator/interviews/${req.id}`}
                          className="inline-block mt-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Schedule →
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Scheduled Interviews */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="px-6 py-4 bg-green-50 border-b border-green-200">
                <h2 className="text-xl font-semibold text-gray-800">✅ Scheduled Interviews ({scheduled.length})</h2>
              </div>
              <div className="p-6 max-h-96 overflow-y-auto">
                {scheduled.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No scheduled interviews.</p>
                ) : (
                  <ul className="space-y-4">
                    {scheduled.map((int) => (
                      <li key={int.id} className="border-b pb-3">
                        <p className="font-semibold text-gray-800">{int.student.name || int.student.email}</p>
                        <p className="text-sm text-gray-600">{formatDate(int.scheduledAt)}</p>
                        {int.meetingLink && (
                          <a
                            href={int.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block mt-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            Join Meeting →
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link href="/coordinator" className="text-blue-600 hover:underline">← Back to Dashboard</Link>
          </div>
        </div>
      </div>
    </>
  );
}