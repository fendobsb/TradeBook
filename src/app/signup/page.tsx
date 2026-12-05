
"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function SignupPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: "https://stunning-doodle-wvj5gq5xwgwv29ww-3000.app.github.dev/",
        data: {
            first_name: firstName,
            last_name: lastName,
            birth_date: birthDate,
        },
      },
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(
      "Account created! Check your email to confirm your registration."
    );
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111a2b] p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            <span className="text-emerald-400">Trade</span>Book
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Track. Analyze. Improve.
          </p>
          <h2 className="mt-7 text-xl font-semibold">Create your account</h2>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm text-slate-300">First name</label>
            <input
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-4 py-3 outline-none focus:border-emerald-400"
              placeholder="Your first name"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">Last name</label>
            <input
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-4 py-3 outline-none focus:border-emerald-400"
              placeholder="Your last name"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">Date of birth</label>
            <input
              required
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-4 py-3 outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-4 py-3 outline-none focus:border-emerald-400"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">Password</label>
            <input
              required
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-4 py-3 outline-none focus:border-emerald-400"
              placeholder="At least 8 characters"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-400 py-3 font-semibold text-[#07111b] transition hover:bg-emerald-300 disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        {message && (
          <p className="mt-5 rounded-lg bg-white/5 p-3 text-center text-sm text-slate-200">
            {message}
          </p>
        )}

        <p className="mt-6 text-center text-xs text-slate-500">
          By creating an account, you agree to use TradeBook responsibly.
        </p>
      </div>
    </main>
  );
}

