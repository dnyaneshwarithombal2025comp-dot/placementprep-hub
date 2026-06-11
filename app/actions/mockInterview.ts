'use server';

import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function requestInterview(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');

  const scheduledAt = new Date(formData.get('scheduledAt') as string);
  const notes = formData.get('notes') as string;

  const interview = await prisma.mockInterview.create({
    data: {
      studentId: session.user.id,
      scheduledAt,
      notes,
      status: 'REQUESTED',
    },
  });

  revalidatePath('/mock-interviews');
  return interview;
}

export async function scheduleInterview(interviewId: string, scheduledAt: Date, meetingLink: string) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user.role !== 'COORDINATOR' && session.user.role !== 'ADMIN')) {
    throw new Error('Only coordinators can schedule interviews');
  }

  const interview = await prisma.mockInterview.update({
    where: { id: interviewId },
    data: {
      scheduledAt,
      meetingLink,
      coordinatorId: session.user.id,
      status: 'SCHEDULED',
    },
    include: { student: true },
  });

  // Send email to student
  await resend.emails.send({
    from: process.env.FROM_EMAIL!,
    to: interview.student.email,
    subject: 'Mock Interview Scheduled',
    html: `<p>Your mock interview has been scheduled for ${scheduledAt.toLocaleString()}. Meeting link: <a href="${meetingLink}">${meetingLink}</a></p>`,
  });

  revalidatePath('/coordinator/interviews');
  return interview;
}

export async function cancelInterview(interviewId: string) {
  const session = await getServerSession(authOptions);
  if (!session) throw new Error('Unauthorized');

  await prisma.mockInterview.update({
    where: { id: interviewId },
    data: { status: 'CANCELLED' },
  });

  revalidatePath('/mock-interviews');
  revalidatePath('/coordinator/interviews');
}