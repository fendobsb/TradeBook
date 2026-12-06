
"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function SignupPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("classic");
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
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          first_name: firstName,
          last_name: lastName,
          birth_date: birthDate,
          intended_plan: selectedPlan,
        },
      },
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(
      selectedPlan === "classic"
        ? "Account created! Check your email to confirm your registration. Your Classic plan is selected."
        : "Account created! Check your email to confirm your registration. Your selected plan will be activated after email confirmation and Stripe checkout."
    );
  }

  const plans = [
    {
      id: "classic",
      name: "Classic",
      price: "Free",
      description: "Essential trading journal and statistics.",
    },
    {
      id: "premium",
      name: "Premium",
      price: "9.99 €/month",
      description: "Advanced analysis and detailed statistics. 7-day free trial.",
    },
    {
      id: "premium_plus",
      name: "Premium Plus",
      price: "19.99 €/month",
      description: "All Premium features and exclusive tools. 7-day free trial.",
    },
  ];

  return (
    <main className="min-h-screen bg-[#080d18] text-white flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111a2b] p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            <span className="text-emerald-400">Trade</span>Book
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Track. Analyze. Improve.
          </p>
          <h2 className="mt-7 text-xl font-semibold">
            Create your account
          </h2>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm text-slate-300">
              First name
            </label>
            <input
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-4 py-3 outline-none focus:border-emerald-400"
              placeholder="Your first name"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">
              Last name
            </label>
            <input
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-4 py-3 outline-none focus:border-emerald-400"
              placeholder="Your last name"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">
              Date of birth
            </label>
            <input
              required
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#0b1220] px-4 py-3 outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">
              Email
            </label>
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
            <label className="mb-1 block text-sm text-slate-300">
              Password
            </label>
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

          <div className="border-t border-white/10 pt-5">
            <h3 className="text-lg font-semibold mb-2">
              Choose your TradeBook plan
            </h3>
            <p className="text-sm text-slate-400 mb-4">
              Select the plan you want to start with.
            </p>

            <div className="space-y-3">
              {plans.map((plan) => (
                <label
                  key={plan.id}
                  className={`block cursor-pointer rounded-xl border p-4 transition ${
                    selectedPlan === plan.id
                      ? "border-emerald-400 bg-emerald-400/10"
                      : "border-white/10 bg-[#0b1220] hover:border-white/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="plan"
                        value={plan.id}
                        checked={selectedPlan === plan.id}
                        onChange={() => setSelectedPlan(plan.id)}
                        className="accent-emerald-400"
                      />
                      <span className="font-semibold">{plan.name}</span>
                    </div>
                    <span className="text-emerald-400 text-sm font-semibold">
                      {plan.price}
                    </span>
                  </div>
                  <p className="ml-7 mt-2 text-xs text-slate-400">
                    {plan.description}
                  </p>
                </label>
              ))}
            </div>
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
