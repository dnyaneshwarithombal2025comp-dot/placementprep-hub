"use client"

import { useSession, signOut } from "next-auth/react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export default function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()

  if (!session) return null

  const navItems = [
    { name: "Dashboard", href: "/dashboard" },
    { name: "Companies", href: "/companies" },
    { name: "Mock Interviews", href: "/mock-interviews" },
  ]

  if (session.user?.role === "COORDINATOR" || session.user?.role === "ADMIN") {
    navItems.push({ name: "Coordinator Panel", href: "/coordinator" })
  }

  return (
    <nav className="bg-white shadow-md">
      <div className="container mx-auto flex items-center justify-between p-4">
        <Link href="/dashboard" className="text-xl font-bold text-blue-600">
          PlacementPrep Hub
        </Link>
        <div className="flex gap-6">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${
                pathname === item.href
                  ? "text-blue-600 font-semibold"
                  : "text-gray-600 hover:text-blue-500"
              }`}
            >
              {item.name}
            </Link>
          ))}
          <button
            onClick={() => signOut({ callbackUrl: "/auth/signin" })}
            className="text-red-500 hover:text-red-700"
          >
            Sign Out
          </button>
        </div>
      </div>
    </nav>
  )
}