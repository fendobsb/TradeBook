
"use client";

import { useState } from "react";

export default function PricingPage() {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [error, setError] = useState("");

  const plans = [
    {
      id: "classic",
      name: "Classic",
      price: "0",
      description: "Pour commencer à suivre ses performances.",
      features: [
        "Journal de trading",
        "Ajout manuel des trades",
        "Statistiques essentielles",
      ],
      button: "Current free plan",
      popular: false,
    },
    {
      id: "premium",
      name: "Premium",
      price: "9.99",
      description: "Pour les traders qui veulent progresser.",
      features: [
        "Tout Classic",
        "Analyses avancées",
        "Statistiques détaillées",
        "Suivi de performance",
      ],
      button: "Start 7-day free trial",
      popular: true,
    },
    {
      id: "premium_plus",
      name: "Premium Plus",
      price: "19.99",
      description: "Pour exploiter tout le potentiel de TradeBook.",
      features: [
        "Tout Premium",
        "Outils d'analyse supplémentaires",
        "Fonctionnalités exclusives",
        "Accès prioritaire aux nouveautés",
      ],
      button: "Start 7-day free trial",
      popular: false,
    },
  ];

  async function handlePlanClick(planId: string) {
    setError("");

    if (planId === "classic") {
      setSelectedPlan("Classic");
      return;
    }

    try {
      setLoadingPlan(planId);

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ plan: planId }),
      });

      const data = await response.json();

      if (!response.ok || !data.url) {
        throw new Error(
          data.error || "Impossible de démarrer le paiement."
        );
      }

      window.location.assign(data.url);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue."
      );
      setLoadingPlan(null);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white px-6 py-12">
      <div className="max-w-6xl mx-auto">
        <a
          href="/profile"
          className="text-emerald-400 hover:underline"
        >
          ← Back to profile
        </a>

        <div className="text-center mt-12 mb-14">
          <p className="text-emerald-400 font-semibold tracking-widest uppercase text-sm">
            TradeBook Plans
          </p>

          <h1 className="text-4xl md:text-5xl font-bold mt-4">
            Choose your plan
          </h1>

          <p className="text-slate-400 mt-4 text-lg">
            Take control of your trading performance.
          </p>

          <p className="text-emerald-400 mt-3 font-semibold">
            Try Premium or Premium Plus free for 7 days.
          </p>
        </div>

        {error && (
          <div className="mb-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-center text-red-300">
            {error}
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-3xl border p-8 flex flex-col ${
                plan.popular
                  ? "border-emerald-400 bg-slate-900 shadow-xl shadow-emerald-400/10"
                  : "border-white/10 bg-slate-900"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-400 text-slate-950 text-xs font-bold px-4 py-1 rounded-full">
                  MOST POPULAR
                </span>
              )}

              <h2 className="text-2xl font-bold">{plan.name}</h2>

              <p className="text-slate-400 text-sm mt-3 min-h-10">
                {plan.description}
              </p>

              <div className="mt-7 mb-2">
                <span className="text-4xl font-bold">
                  {plan.price === "0" ? "Free" : `${plan.price} €`}
                </span>

                {plan.price !== "0" && (
                  <span className="text-slate-400"> / month</span>
                )}
              </div>

              {plan.price !== "0" && (
                <p className="text-emerald-400 text-sm font-semibold mb-5">
                  7 days free, then {plan.price} €/month
                </p>
              )}

              <div className="border-t border-white/10 my-5" />

              <ul className="space-y-4 flex-1">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="text-slate-300 flex gap-3 text-sm"
                  >
                    <span className="text-emerald-400">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handlePlanClick(plan.id)}
                disabled={loadingPlan !== null}
                className={`w-full mt-8 rounded-xl py-3 font-bold transition disabled:opacity-50 disabled:cursor-not-allowed ${
                  plan.popular
                    ? "bg-emerald-400 text-slate-950 hover:bg-emerald-300"
                    : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {loadingPlan === plan.id
                  ? "Redirecting..."
                  : plan.button}
              </button>
            </div>
          ))}
        </div>

        {selectedPlan && (
          <div className="mt-8 rounded-xl border border-emerald-400/30 bg-slate-900 p-5 text-center">
            <p className="text-emerald-400 font-semibold">
              You selected {selectedPlan}.
            </p>
            <p className="text-slate-400 text-sm mt-2">
              This is your free plan.
            </p>
          </div>
        )}

        <p className="text-center text-slate-500 text-xs mt-12">
          Cancel anytime. No payment is taken during the 7-day trial.
          Subscription terms will be displayed before payment.
        </p>
      </div>
    </main>
  );
}
