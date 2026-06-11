import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import InterviewRequestForm from '@/components/InterviewRequestForm';
import Link from 'next/link';

function formatDate(date: Date | string) {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTime(date: Date | string) {
  const d = new Date(date);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export default async function MockInterviewsPage() {
  const session = await getServerSession(authOptions);
  if (!session) return <div className="text-center mt-10">Please sign in to access this page.</div>;

  const interviews = await prisma.mockInterview.findMany({
    where: { studentId: session.user.id },
    orderBy: { scheduledAt: 'desc' },
  });

  const requested = interviews.filter(i => i.status === 'REQUESTED');
  const scheduled = interviews.filter(i => i.status === 'SCHEDULED');
  const completed = interviews.filter(i => i.status === 'COMPLETED');

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">🎤 Mock Interviews</h1>
            <p className="text-gray-600 mt-1">Practice with real‑life scenarios and get feedback.</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Request Form */}
            <div className="bg-white rounded-2xl shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
                <h2 className="text-xl font-semibold text-white">📝 Request an Interview</h2>
                <p className="text-blue-100 text-sm">Fill the details below – a coordinator will get back to you.</p>
              </div>
              <div className="p-6">
                <InterviewRequestForm />
              </div>
            </div>

            {/* Status Cards */}
            <div className="space-y-6">
              {/* Pending Requests */}
              <div className="bg-white rounded-xl shadow overflow-hidden">
                <div className="px-6 py-3 bg-yellow-50 border-b border-yellow-100">
                  <h3 className="font-semibold text-yellow-800">⏳ Pending Requests ({requested.length})</h3>
                </div>
                <div className="p-4 max-h-80 overflow-y-auto">
                  {requested.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No pending requests.</p>
                  ) : (
                    <ul className="space-y-4">
                      {requested.map(req => (
                        <li key={req.id} className="border-b pb-3 last:border-0">
                          <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 text-yellow-600 text-lg">📅</div>
                            <div className="flex-1">
                              <div className="font-semibold text-gray-800">
                                {formatDate(req.scheduledAt)} at {formatTime(req.scheduledAt)}
                              </div>
                              {req.notes && (
                                <p className="text-sm text-gray-500 mt-1 italic">"{req.notes}"</p>
                              )}
                              <span className="inline-block mt-2 px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                                Awaiting schedule
                              </span>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Scheduled Interviews */}
              <div className="bg-white rounded-xl shadow overflow-hidden">
                <div className="px-6 py-3 bg-green-50 border-b border-green-100">
                  <h3 className="font-semibold text-green-800">✅ Upcoming / Scheduled ({scheduled.length})</h3>
                </div>
                <div className="p-4 max-h-80 overflow-y-auto">
                  {scheduled.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No scheduled interviews yet.</p>
                  ) : (
                    <ul className="space-y-4">
                      {scheduled.map(sch => (
                        <li key={sch.id} className="border-b pb-3 last:border-0">
                          <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 text-green-600 text-lg">📅</div>
                            <div className="flex-1">
                              <div className="font-semibold text-gray-800">
                                {formatDate(sch.scheduledAt)} at {formatTime(sch.scheduledAt)}
                              </div>
                              {sch.meetingLink && (
                                <a
                                  href={sch.meetingLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 text-sm mt-1 inline-block hover:underline"
                                >
                                  Join meeting ↗
                                </a>
                              )}
                              <span className="inline-block mt-2 px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                                Scheduled
                              </span>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {completed.length > 0 && (
                <div className="bg-white rounded-xl shadow overflow-hidden">
                  <div className="px-6 py-3 bg-gray-50 border-b border-gray-100">
                    <h3 className="font-semibold text-gray-600">✅ Completed ({completed.length})</h3>
                  </div>
                  <div className="p-4">
                    <ul className="space-y-2">
                      {completed.map(comp => (
                        <li key={comp.id} className="text-sm text-gray-500">
                          {formatDate(comp.scheduledAt)} at {formatTime(comp.scheduledAt)} – {comp.notes || 'Interview completed'}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="text-center mt-8">
            <Link href="/dashboard" className="text-blue-600 hover:underline">← Back to Dashboard</Link>
          </div>
        </div>
      </div>
    </>
  );
}