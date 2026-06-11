import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Navbar from '@/components/Navbar'
import QuestionCard from '@/components/QuestionCard'

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/auth/signin')

  // Await the params Promise to get the actual object
  const { id } = await params

  const company = await prisma.company.findUnique({
    where: { id },
    include: { questions: true },
  })

  if (!company) {
    return (
      <>
        <Navbar />
        <div className="container mx-auto p-6">
          <p>Company not found.</p>
        </div>
      </>
    )
  }

  // Get solved status for current user
  const solvedQuestions = await prisma.solvedQuestion.findMany({
    where: {
      userId: session.user.id,
      questionId: { in: company.questions.map((q) => q.id) },
    },
    select: { questionId: true },
  })
  const solvedSet = new Set(solvedQuestions.map((sq) => sq.questionId))

  return (
    <>
      <Navbar />
      <div className="container mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">{company.name}</h1>
          <p className="text-gray-600 mt-2">
            Solved: {solvedSet.size} / {company.questions.length} questions
          </p>
        </div>

        <div className="space-y-4">
          {company.questions.map((question) => (
            <QuestionCard
              key={question.id}
              question={question}
              isSolved={solvedSet.has(question.id)}
            />
          ))}
        </div>
      </div>
    </>
  )
}