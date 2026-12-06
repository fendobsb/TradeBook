
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=confirmation", url.origin));
  }

  try {
    const supabase = await createClient();

    const { error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      console.error("Erreur de confirmation Supabase:", exchangeError);
      return NextResponse.redirect(
        new URL("/login?error=confirmation", url.origin)
      );
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.redirect(
        new URL("/login?error=authentication", url.origin)
      );
    }

    const plan = user.user_metadata?.intended_plan;

    if (plan === "classic") {
      return NextResponse.redirect(new URL("/", url.origin));
    }

    if (plan !== "premium" && plan !== "premium_plus") {
      return NextResponse.redirect(new URL("/", url.origin));
    }

    const prices: Record<string, string | undefined> = {
      premium: process.env.STRIPE_PRICE_PREMIUM,
      premium_plus: process.env.STRIPE_PRICE_PREMIUM_PLUS,
    };

    const priceId = prices[plan];

    if (!process.env.STRIPE_SECRET_KEY || !priceId) {
      console.error("Configuration Stripe incomplète.");
      return NextResponse.redirect(
        new URL("/pricing?error=checkout", url.origin)
      );
    }
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

if (!siteUrl) {
  throw new Error("Adresse du site introuvable.");
}

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      client_reference_id: user.id,
      customer_email: user.email,
      subscription_data: {
        trial_period_days: 7,
        metadata: {
          user_id: user.id,
          plan,
        },
      },
      metadata: {
        user_id: user.id,
        plan,
      },
      success_url: `${siteUrl}/profile?checkout=success`,
      cancel_url: `${siteUrl}/pricing?checkout=cancelled`,
    });

    if (!session.url) {
      return NextResponse.redirect(
        new URL("/pricing?error=checkout", url.origin)
      );
    }

    return NextResponse.redirect(session.url);
  } catch (error) {
    console.error("Erreur dans le callback d'inscription:", error);
    return NextResponse.redirect(
      new URL("/pricing?error=checkout", url.origin)
    );
  }
}
