
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function ProfilePage() {
  const [email, setEmail] = useState("");
  const [plan, setPlan] = useState("classic");
const [subscriptionStatus, setSubscriptionStatus] = useState("active");
const [loadingSubscription, setLoadingSubscription] = useState(true);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        window.location.href = "/login";
        return;
      }

      setEmail(userData.user.email ?? "");
      const { data: subscription, error: subscriptionError } =
  await supabase
    .from("subscriptions")
    .select("plan, status")
    .eq("user_id", userData.user.id)
    .maybeSingle();

if (subscriptionError) {
  setError(subscriptionError.message);
} else if (subscription) {
  setPlan(subscription.plan);
  setSubscriptionStatus(subscription.status);
}

setLoadingSubscription(false);

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("first_name, last_name")
        .eq("id", userData.user.id)
        .maybeSingle();

      if (profileError) {
        setError(profileError.message);
      } else if (profile) {
        setFirstName(profile.first_name ?? "");
        setLastName(profile.last_name ?? "");
      }

      setLoading(false);
    }

    loadProfile();
  }, []);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      window.location.href = "/login";
      return;
    }

    const { error: saveError } = await supabase
      .from("profiles")
      .upsert(
        {
          id: userData.user.id,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    setSaving(false);

    if (saveError) {
      setError(saveError.message);
      return;
    }

    setMessage("Profile updated successfully!");
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
      return;
    }

    window.location.href = "/login";
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Loading...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <a href="/" className="text-emerald-400 hover:underline">
          ← Back to dashboard
        </a>

        <h1 className="text-3xl font-bold mt-8 mb-2">
          My profile
        </h1>

        <p className="text-slate-400 mb-8">
          Manage your TradeBook account.
        </p>
        <div className="bg-slate-900 border border-emerald-400/20 rounded-2xl p-6 mb-6">
  <h2 className="text-lg font-bold mb-3">My subscription</h2>

  {loadingSubscription ? (
    <p className="text-slate-400">Loading subscription...</p>
  ) : (
    <>
      <p className="text-slate-400 text-sm">Current plan</p>
      <p className="text-2xl font-bold text-emerald-400 capitalize">
        {plan.replace("_", " ")}
      </p>
      <p className="text-sm text-slate-400 mt-2">
        Status: <span className="text-emerald-400">{subscriptionStatus}</span>
      </p>
    </>
  )}
</div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6">
          <form onSubmit={saveProfile} className="space-y-5">
            <div>
              <label className="block text-sm text-slate-400 mb-2">
                First name
              </label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Your first name"
                className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-white outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Last name
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Your last name"
                className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-white outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Email address
              </label>
              <p className="text-lg font-semibold">{email}</p>
            </div>

            {message && (
              <p className="text-sm text-emerald-400">{message}</p>
            )}

            {error && (
              <p className="text-sm text-rose-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-400 px-5 py-3 font-bold text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>

          <div className="border-t border-white/10 mt-8 pt-6">
            <button
              onClick={logout}
              className="rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 px-5 py-3 hover:bg-red-500/20"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
