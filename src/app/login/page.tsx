"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { FormEvent } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMessage("Sign-in failed. Check your email and password.");
      setIsSubmitting(false);
      return;
    }

    if (data.user.app_metadata.role !== "admin") {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        console.error("Unable to clear non-admin session:", signOutError.message);
      }
      setErrorMessage("This account does not have administrator access.");
      setIsSubmitting(false);
      return;
    }

    router.replace("/admin");
    router.refresh();
  };

  const signInNotice =
    searchParams.get("error") === "not-admin"
      ? "This account does not have administrator access."
      : searchParams.get("error") === "session"
        ? "Your session could not be verified. Please sign in again."
        : "";

  return (
    <main className="min-h-screen flex items-center justify-center bg-surface p-4 text-on-surface">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-5 rounded-2xl border border-outline-variant bg-surface-container-lowest p-7 shadow-lg"
      >
        <div>
          <h1 className="text-headline-md font-headline-md font-bold text-primary">
            PARA PO! Admin
          </h1>
          <p className="mt-2 text-body-sm text-on-surface-variant">
            Sign in with an administrator account to continue.
          </p>
        </div>
        {signInNotice && (
          <p role="alert" className="rounded-lg bg-error-container p-3 text-body-sm text-on-error-container">
            {signInNotice}
          </p>
        )}
        {errorMessage && (
          <p role="alert" className="rounded-lg bg-error-container p-3 text-body-sm text-on-error-container">
            {errorMessage}
          </p>
        )}
        <label className="block space-y-1.5 text-body-sm font-semibold">
          Email
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-11 w-full rounded-lg border border-outline-variant bg-surface px-3 font-normal"
          />
        </label>
        <label className="block space-y-1.5 text-body-sm font-semibold">
          Password
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="h-11 w-full rounded-lg border border-outline-variant bg-surface px-3 font-normal"
          />
        </label>
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-11 w-full rounded-lg bg-primary text-on-primary font-semibold disabled:cursor-wait disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-surface text-on-surface">
          Loading sign-in...
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
