import { requireCoordinator } from '@/lib/roleCheck';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { scheduleInterview } from '@/app/actions/mockInterview';

export default async function ScheduleInterviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireCoordinator();
  const { id } = await params;

  const interview = await prisma.mockInterview.findUnique({
    where: { id },
    include: { student: true },
  });

  if (!interview) {
    return (
      <>
        <Navbar />
        <div className="container mx-auto p-6">
          <p className="text-red-600">Interview request not found.</p>
          <Link href="/coordinator/interviews" className="text-blue-600 hover:underline">← Back</Link>
        </div>
      </>
    );
  }

  async function handleSchedule(formData: FormData) {
    'use server';
    const scheduledAt = new Date(formData.get('scheduledAt') as string);
    const meetingLink = formData.get('meetingLink') as string;
    await scheduleInterview(id, scheduledAt, meetingLink);
    redirect('/coordinator/interviews');
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-2xl">
          <Link href="/coordinator/interviews" className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back to requests
          </Link>

          <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Schedule Interview</h1>
            <p className="text-gray-700 mb-6">
              Student: <span className="font-semibold">{interview.student.name || interview.student.email}</span>
            </p>

            <form action={handleSchedule} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">
                  Date & Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  name="scheduledAt"
                  required
                  defaultValue={new Date(interview.scheduledAt).toISOString().slice(0, 16)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                />
                <p className="text-xs text-gray-500 mt-1">Select the interview date and time (your local timezone).</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">
                  Meeting Link <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  name="meetingLink"
                  required
                  placeholder="https://meet.google.com/xxx-xxxx-xxx"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                />
                <p className="text-xs text-gray-500 mt-1">Paste a Google Meet or Zoom link.</p>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition font-medium"
              >
                Confirm Schedule
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}