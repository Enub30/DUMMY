"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

function ErrorContent() {
  const searchParams = useSearchParams();
  const message = searchParams.get("message");

  const getErrorMessage = (message: string | null) => {
    switch (message) {
      case "missing-email":
        return "Email verification link is missing required information.";
      case "email-verification-failed":
        return "Email verification failed. Please try again or request a new verification link.";
      case "user-not-found":
        return "User not found after verification. Please try registering again.";
      case "database-error":
        return "There was an error setting up your account. Please try again.";
      case "invalid-verification-link":
        return "Invalid verification link. Please check your email for the correct link.";
      default:
        return "An unexpected error occurred. Please try again.";
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md space-y-6 p-8 bg-white rounded-xl shadow-lg text-center">
        <div className="text-red-500 text-6xl mb-4">⚠️</div>
        <h1 className="text-2xl font-semibold text-gray-800">Oops!</h1>
        <p className="text-gray-600">{getErrorMessage(message)}</p>

        <div className="space-y-3">
          <Link
            href="/login"
            className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors">
            Go to Login
          </Link>
          <Link
            href="/register"
            className="block w-full bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-md transition-colors">
            Create New Account
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function ErrorPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="w-full max-w-md space-y-6 p-8 bg-white rounded-xl shadow-lg text-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-semibold text-gray-800">Loading...</h1>
          </div>
        </main>
      }>
      <ErrorContent />
    </Suspense>
  );
}
