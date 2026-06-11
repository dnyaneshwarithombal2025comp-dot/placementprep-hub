const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
async function main() {
  const updated = await prisma.user.updateMany({
    where: { email: 'your_email' },
    data: { role: 'COORDINATOR' }
  })
  console.log(updated)
}
main().finally(() => prisma.$disconnect())