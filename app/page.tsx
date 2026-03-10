"use client";

import React, { useState, useEffect } from "react";
import { id } from "@instantdb/react";
import db from "@/lib/db";

function Login() {
  const [sentEmail, setSentEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
        {!sentEmail ? (
          <EmailStep
            onSendEmail={setSentEmail}
            sending={sending}
            setSending={setSending}
          />
        ) : (
          <CodeStep
            sentEmail={sentEmail}
            onBack={() => setSentEmail("")}
            verifying={verifying}
            setVerifying={setVerifying}
          />
        )}
      </div>
    </div>
  );
}

function EmailStep({
  onSendEmail,
  sending,
  setSending,
}: {
  onSendEmail: (email: string) => void;
  sending: boolean;
  setSending: (v: boolean) => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = inputRef.current?.value?.trim();
    if (!email) return;
    setSending(true);
    db.auth.sendMagicCode({ email }).then(
      () => onSendEmail(email),
      (err: { body?: { message?: string } }) => {
        alert("Failed to send code: " + (err?.body?.message ?? "Unknown error"));
        setSending(false);
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
      <h2 className="text-xl font-semibold text-stone-800">
        Sign in or sign up
      </h2>
      <p className="text-sm text-stone-600">
        Enter your email and we&apos;ll send you a one-time code. No password
        needed.
      </p>
      <input
        ref={inputRef}
        type="email"
        className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
        placeholder="you@example.com"
        required
        autoFocus
        disabled={sending}
      />
      <button
        type="submit"
        disabled={sending}
        className="w-full rounded-lg bg-amber-600 px-3 py-2 font-medium text-white hover:bg-amber-700 disabled:opacity-50"
      >
        {sending ? "Sending…" : "Send code"}
      </button>
    </form>
  );
}

function CodeStep({
  sentEmail,
  onBack,
  verifying,
  setVerifying,
}: {
  sentEmail: string;
  onBack: () => void;
  verifying: boolean;
  setVerifying: (v: boolean) => void;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = inputRef.current?.value?.trim();
    if (!code) return;
    setVerifying(true);
    db.auth.signInWithMagicCode({ email: sentEmail, code }).then(
      () => {},
      (err: { body?: { message?: string } }) => {
        alert("Invalid code: " + (err?.body?.message ?? "Try again"));
        inputRef.current!.value = "";
        setVerifying(false);
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
      <h2 className="text-xl font-semibold text-stone-800">Check your email</h2>
      <p className="text-sm text-stone-600">
        We sent a code to <strong className="text-stone-800">{sentEmail}</strong>
        . Enter it below.
      </p>
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
        placeholder="123456"
        required
        autoFocus
        disabled={verifying}
      />
      <button
        type="submit"
        disabled={verifying}
        className="w-full rounded-lg bg-amber-600 px-3 py-2 font-medium text-white hover:bg-amber-700 disabled:opacity-50"
      >
        {verifying ? "Verifying…" : "Verify code"}
      </button>
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-stone-500 hover:text-stone-700"
      >
        ← Use a different email
      </button>
    </form>
  );
}

function useEnsureProfile(user: { id: string } | undefined) {
  const profileQuery = db.useQuery({
    profiles: {
      $: { where: { user: user?.id ?? "" } },
    },
  });
  const profile = profileQuery.data?.profiles?.[0];

  useEffect(() => {
    if (!user?.id || profile || profileQuery.isLoading) return;
    db.transact(
      db.tx.profiles[user.id].update({}).link({ user: user.id })
    );
  }, [user?.id, profile, profileQuery.isLoading]);

  return { profile, isLoading: profileQuery.isLoading };
}

function Main() {
  const { user } = db.useAuth();
  const { profile } = useEnsureProfile(user ?? undefined);
  const { data, isLoading, error } = db.useQuery({
    poems: {
      $: { order: { createdAt: "desc" } },
      author: { user: {} },
    },
  });
  const poems = data?.poems ?? [];

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between border-b border-stone-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">
          Poetry Share
        </h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-stone-500">{user?.email}</span>
          <button
            onClick={() => db.auth.signOut()}
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
          >
            Sign out
          </button>
        </div>
      </header>

      <PoemForm authorId={profile?.id} />

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-semibold text-stone-800">
          All poems
        </h2>
        {error && (
          <p className="text-red-600">Error loading poems: {error.message}</p>
        )}
        {isLoading && (
          <p className="text-stone-500">Loading poems…</p>
        )}
        {!isLoading && !error && poems.length === 0 && (
          <p className="text-stone-500">No poems yet. Post the first one!</p>
        )}
        <ul className="space-y-6">
          {poems.map((poem) => {
            const author = Array.isArray(poem.author)
              ? poem.author[0]
              : poem.author;
            const authorName =
              (author as { handle?: string; user?: { email?: string } } | undefined)
                ?.handle ||
              (author as { user?: { email?: string } } | undefined)?.user?.email ||
              "Anonymous";
            return (
            <li
              key={poem.id}
              className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <h3 className="font-semibold text-stone-900">{poem.title}</h3>
              <p className="mt-1 text-sm text-stone-500">
                by {authorName}
              </p>
              <pre className="mt-3 whitespace-pre-wrap font-sans text-stone-700">
                {poem.body}
              </pre>
              <p className="mt-2 text-xs text-stone-400">
                {poem.createdAt
                  ? new Date(poem.createdAt).toLocaleDateString(undefined, {
                      dateStyle: "medium",
                    })
                  : ""}
              </p>
            </li>
          );
          })}
        </ul>
      </section>
    </div>
  );
}

function PoemForm({ authorId }: { authorId: string | undefined }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim() || !authorId) return;
    db.transact(
      db.tx.poems[id()]
        .update({
          title: title.trim(),
          body: body.trim(),
          createdAt: Date.now(),
        })
        .link({ author: authorId })
    );
    setTitle("");
    setBody("");
  };

  if (!authorId) return null;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
    >
      <h2 className="mb-4 text-lg font-semibold text-stone-800">
        Share a poem
      </h2>
      <div className="space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          required
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Your poem…"
          rows={6}
          className="w-full resize-y rounded-lg border border-stone-300 px-3 py-2 text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          required
        />
      </div>
      <button
        type="submit"
        className="mt-3 w-full rounded-lg bg-amber-600 px-3 py-2 font-medium text-white hover:bg-amber-700"
      >
        Post poem
      </button>
    </form>
  );
}

export default function App() {
  const { isLoading, user, error } = db.useAuth();
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-stone-500">
        Loading…
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4 text-red-600">
        Error: {error.message}
      </div>
    );
  }
  if (user) {
    return <Main />;
  }
  return <Login />;
}
