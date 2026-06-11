import { PrismaClient, Difficulty } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create companies (skip duplicates)
  const companies = [
    { name: 'Google', logo: 'https://logo.clearbit.com/google.com' },
    { name: 'Amazon', logo: 'https://logo.clearbit.com/amazon.com' },
    { name: 'Microsoft', logo: 'https://logo.clearbit.com/microsoft.com' },
    { name: 'TCS', logo: 'https://logo.clearbit.com/tcs.com' },
    { name: 'Infosys', logo: 'https://logo.clearbit.com/infosys.com' },
  ]

  for (const company of companies) {
    await prisma.company.upsert({
      where: { name: company.name },
      update: {},
      create: company,
    })
  }
  console.log('Companies added.')

  // Get company IDs
  const google = await prisma.company.findUnique({ where: { name: 'Google' } })
  const amazon = await prisma.company.findUnique({ where: { name: 'Amazon' } })
  const microsoft = await prisma.company.findUnique({ where: { name: 'Microsoft' } })

  if (!google || !amazon || !microsoft) {
    throw new Error('Missing required companies')
  }

  // Clear existing questions (optional – to avoid duplicates)
  await prisma.question.deleteMany()

  // Create questions with correct Difficulty enum
  const questions = [
    {
      title: 'Two Sum',
      description: 'Given an array of integers nums and an integer target, return indices of the two numbers that add up to target.',
      difficulty: Difficulty.EASY,
      companyId: google.id,
    },
    {
      title: 'Reverse a Linked List',
      description: 'Given the head of a singly linked list, reverse the list and return its head.',
      difficulty: Difficulty.EASY,
      companyId: google.id,
    },
    {
      title: 'Longest Substring Without Repeating Characters',
      description: 'Given a string s, find the length of the longest substring without repeating characters.',
      difficulty: Difficulty.MEDIUM,
      companyId: amazon.id,
    },
    {
      title: 'Lowest Common Ancestor',
      description: 'Given a binary tree, find the lowest common ancestor (LCA) of two given nodes.',
      difficulty: Difficulty.MEDIUM,
      companyId: microsoft.id,
    },
  ]

  for (const q of questions) {
    await prisma.question.create({ data: q })
  }
  console.log(`Added ${questions.length} questions.`)

  console.log('Seeding complete.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })