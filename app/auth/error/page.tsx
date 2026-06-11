import Link from "next/link"

export default function AuthError() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-red-600">Authentication Error</h1>
        <p className="mt-2">Something went wrong while signing in.</p>
        <Link href="/auth/signin" className="mt-4 inline-block text-blue-600 underline">
          Try again
        </Link>
      </div>
    </div>
  )
}