const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  // Create companies
  const companies = await prisma.company.createMany({
    data: [
      { name: 'Google', logo: 'https://logo.clearbit.com/google.com' },
      { name: 'Amazon', logo: 'https://logo.clearbit.com/amazon.com' },
      { name: 'Microsoft', logo: 'https://logo.clearbit.com/microsoft.com' },
      { name: 'TCS', logo: 'https://logo.clearbit.com/tcs.com' },
      { name: 'Infosys', logo: 'https://logo.clearbit.com/infosys.com' },
    ],
    skipDuplicates: true,
  })
  console.log(`Added ${companies.count} companies`)

  // Get company IDs
  const google = await prisma.company.findUnique({ where: { name: 'Google' } })
  const amazon = await prisma.company.findUnique({ where: { name: 'Amazon' } })
  const microsoft = await prisma.company.findUnique({ where: { name: 'Microsoft' } })

  // Create questions
  const questions = [
    { title: 'Two Sum', description: 'Given an array of integers nums and an integer target, return indices of the two numbers that add up to target.', difficulty: 'EASY', companyId: google.id },
    { title: 'Reverse a Linked List', description: 'Given the head of a singly linked list, reverse the list and return its head.', difficulty: 'EASY', companyId: google.id },
    { title: 'Longest Substring Without Repeating Characters', description: 'Given a string s, find the length of the longest substring without repeating characters.', difficulty: 'MEDIUM', companyId: amazon.id },
    { title: 'Lowest Common Ancestor', description: 'Given a binary tree, find the lowest common ancestor (LCA) of two given nodes.', difficulty: 'MEDIUM', companyId: microsoft.id },
  ]

  await prisma.question.deleteMany() // clear existing questions (optional)
  const added = await prisma.question.createMany({ data: questions })
  console.log(`Added ${added.count} questions`)

  console.log('Database seeded successfully!')
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect())