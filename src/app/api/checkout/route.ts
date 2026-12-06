
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "Vous devez être connecté." },
        { status: 401 }
      );
    }

    const { plan } = await request.json();

    const prices: Record<string, string | undefined> = {
      premium: process.env.STRIPE_PRICE_PREMIUM,
      premium_plus: process.env.STRIPE_PRICE_PREMIUM_PLUS,
    };

    const priceId = prices[plan];

    if (!priceId) {
      return NextResponse.json(
        { error: "Offre invalide." },
        { status: 400 }
      );
    }

   const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

if (!siteUrl) {
  return NextResponse.json(
    { error: "Adresse du site introuvable." },
    { status: 500 }
  );
}

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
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

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Erreur Stripe Checkout:", error);

    return NextResponse.json(
      { error: "Impossible de créer la session de paiement." },
      { status: 500 }
    );
  }
}
