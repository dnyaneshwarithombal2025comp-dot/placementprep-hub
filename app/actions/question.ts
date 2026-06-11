'use server'

import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function toggleSolved(questionId: string, isSolved: boolean) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) throw new Error('Unauthorized')

  if (isSolved) {
    // Mark as solved
    await prisma.solvedQuestion.create({
      data: {
        userId: session.user.id,
        questionId: questionId,
      },
    })
  } else {
    // Unmark (remove)
    await prisma.solvedQuestion.deleteMany({
      where: {
        userId: session.user.id,
        questionId: questionId,
      },
    })
  }

  revalidatePath('/companies')
  revalidatePath(`/companies/[companyId]`)
}

export async function getSolvedStatus(questionId: string) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return false

  const solved = await prisma.solvedQuestion.findUnique({
    where: {
      userId_questionId: {
        userId: session.user.id,
        questionId: questionId,
      },
    },
  })
  return !!solved
}