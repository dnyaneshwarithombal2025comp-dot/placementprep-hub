import { getServerSession } from "next-auth"
import { authOptions } from "./auth"
import { redirect } from "next/navigation"

export async function requireCoordinator() {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/auth/signin")
  if (session.user.role !== "COORDINATOR" && session.user.role !== "ADMIN") {
    redirect("/dashboard")
  }
  return session
}