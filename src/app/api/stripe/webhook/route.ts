
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const supabaseAdmin = createSupabaseClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

async function updateSubscription(
  subscription: Stripe.Subscription,
  fallbackMetadata?: Record<string, string>
) {
  const userId =
    subscription.metadata?.user_id || fallbackMetadata?.user_id;

  const plan =
    subscription.metadata?.plan || fallbackMetadata?.plan;

  if (!userId || !["premium", "premium_plus"].includes(plan || "")) {
    throw new Error("Informations utilisateur ou formule manquantes.");
  }

  const { error } = await supabaseAdmin
    .from("subscriptions")
    .upsert(
      {
        user_id: userId,
        plan,
        status: subscription.status,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

  if (error) {
    throw error;
  }
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json(
      { error: "Signature ou configuration webhook manquante." },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    const body = await request.text();

    event = stripe.webhooks.constructEvent(
      body,
      signature,
      webhookSecret
    );
  } catch (error) {
    console.error("Signature Stripe invalide:", error);

    return NextResponse.json(
      { error: "Signature invalide." },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;

        if (session.mode === "subscription" && session.subscription) {
          const subscriptionId =
            typeof session.subscription === "string"
              ? session.subscription
              : session.subscription.id;

          const subscription =
            await stripe.subscriptions.retrieve(subscriptionId);

          await updateSubscription(subscription, {
            user_id: session.metadata?.user_id || session.client_reference_id || "",
            plan: session.metadata?.plan || "",
          });
        }

        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await updateSubscription(subscription);
        break;
      }

      case "invoice.payment_succeeded":
      case "invoice.payment_failed": {
        // Le statut définitif de l'abonnement sera synchronisé
        // par les événements customer.subscription.updated.
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Erreur de synchronisation TradeBook:", error);

    return NextResponse.json(
      { error: "Erreur de synchronisation." },
      { status: 500 }
    );
  }
}
