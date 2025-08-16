"use client";

import { useEffect } from "react";

export default function VerifyEmailPage() {
  useEffect(() => {
    console.log("📧 User visited verify-email page");
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center text-center">
      <div className="max-w-md p-6">
        <h1 className="text-2xl font-semibold">Verify your email</h1>
        <p className="mt-4 text-gray-600">
          We`ve sent a verification link to your email. Please check your inbox
          to continue.
        </p>
        <div className="mt-6 text-sm text-gray-500">
          <p>If you don`t see the email, check your spam folder.</p>
          <p>Click the link in the email to verify your account.</p>
        </div>
      </div>
    </main>
  );
}
