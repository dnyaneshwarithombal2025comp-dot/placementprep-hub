"use client";

import { signIn } from "next-auth/react";

export default function TestGooglePage() {
  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      <h1>Google OAuth Test</h1>
      <button
        onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
        style={{ padding: "0.5rem 1rem", fontSize: "1rem", cursor: "pointer" }}
      >
        Sign in with Google
      </button>
    </div>
  );
}