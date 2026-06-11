import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Link from 'next/link';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/auth/signin');

  // Fetch statistics
  const totalCompanies = await prisma.company.count();
  const totalQuestions = await prisma.question.count();
  const solvedCount = await prisma.solvedQuestion.count({ where: { userId: session.user.id } });
  const pendingInterviews = await prisma.mockInterview.count({
    where: { studentId: session.user.id, status: 'REQUESTED' }
  });

  // Fetch recent solved questions
  const recentSolved = await prisma.solvedQuestion.findMany({
    where: { userId: session.user.id },
    include: { question: { include: { company: true } } },
    orderBy: { solvedAt: 'desc' },
    take: 5
  });

  // Fetch upcoming interviews (scheduled)
  const upcomingInterviews = await prisma.mockInterview.findMany({
    where: { studentId: session.user.id, status: 'SCHEDULED', scheduledAt: { gte: new Date() } },
    orderBy: { scheduledAt: 'asc' },
    take: 3
  });

  // Calculate progress percentage
  const progressPercent = totalQuestions > 0 ? Math.round((solvedCount / totalQuestions) * 100) : 0;

  // For demo, a streak could be calculated (here we just show a mock value)
  const streak = 4; // This would be computed from solved dates in a real implementation

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-100">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white">
          <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold">
                  Welcome back, {session.user.name?.split(' ')[0] || 'Student'}! 🎉
                </h1>
                <p className="text-blue-100 mt-2">
                  Your placement journey continues. Let's crack those interviews.
                </p>
              </div>
              <div className="hidden md:block">
                <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 text-center">
                  <p className="text-sm">Current Streak</p>
                  <p className="text-3xl font-bold">{streak} 🔥</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Companies</p>
                <p className="text-2xl font-bold text-gray-800">{totalCompanies}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Total Questions</p>
                <p className="text-2xl font-bold text-gray-800">{totalQuestions}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Solved</p>
                <p className="text-2xl font-bold text-gray-800">{solvedCount}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4">
              <div className="p-3 bg-yellow-100 rounded-full">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Pending Requests</p>
                <p className="text-2xl font-bold text-gray-800">{pendingInterviews}</p>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="bg-white rounded-xl shadow p-6 mb-8">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-gray-700">Your Progress</h3>
              <span className="text-sm text-gray-600">{progressPercent}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-blue-500 to-indigo-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-sm text-gray-600 mt-2">
              You've solved {solvedCount} out of {totalQuestions} questions. Keep going!
            </p>
          </div>

          {/* Two Column Layout */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Recent Solved */}
            <div className="bg-white rounded-xl shadow overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b">
                <h2 className="text-xl font-semibold text-gray-800">📚 Recently Solved</h2>
              </div>
              <div className="p-6">
                {recentSolved.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No solved questions yet. Start practicing!</p>
                ) : (
                  <ul className="space-y-3">
                    {recentSolved.map(item => (
                      <li key={item.id} className="flex justify-between items-center border-b pb-2">
                        <div>
                          <p className="font-medium text-gray-800">{item.question.title}</p>
                          <p className="text-sm text-gray-600">{item.question.company.name}</p>
                        </div>
                        <span className="text-xs text-green-700 bg-green-100 px-2 py-1 rounded-full">Solved</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-4 text-right">
                  <Link href="/companies" className="text-blue-700 hover:text-blue-900 text-sm font-medium">
                    View all companies →
                  </Link>
                </div>
              </div>
            </div>

            {/* Upcoming Interviews */}
            <div className="bg-white rounded-xl shadow overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b">
                <h2 className="text-xl font-semibold text-gray-800">🎤 Upcoming Interviews</h2>
              </div>
              <div className="p-6">
                {upcomingInterviews.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No scheduled interviews. Request one now!</p>
                ) : (
                  <ul className="space-y-4">
                    {upcomingInterviews.map(interview => (
                      <li key={interview.id} className="flex justify-between items-center border-b pb-2">
                        <div>
                          <p className="font-medium text-gray-800">
                            {new Date(interview.scheduledAt).toLocaleDateString('en-IN', {
                              day: 'numeric', month: 'short', year: 'numeric'
                            })}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(interview.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        {interview.meetingLink && (
                          <a
                            href={interview.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-700 text-sm bg-blue-50 px-3 py-1 rounded-full hover:bg-blue-100"
                          >
                            Join
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-4 text-right">
                  <Link href="/mock-interviews" className="text-blue-700 hover:text-blue-900 text-sm font-medium">
                    Request new interview →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="mt-8 flex flex-wrap gap-4 justify-center">
            <Link
              href="/companies"
              className="px-6 py-3 bg-blue-600 text-white rounded-xl shadow-md hover:bg-blue-700 transition flex items-center gap-2 font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Start Practicing
            </Link>
            <Link
              href="/mock-interviews"
              className="px-6 py-3 bg-green-600 text-white rounded-xl shadow-md hover:bg-green-700 transition flex items-center gap-2 font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Request Mock Interview
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}