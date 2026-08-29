"use client";
import React, { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import type { StripeElementsOptions } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { CheckCircle2, ShieldCheck, Lock, Sparkles, Zap, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Load Stripe outside of component render
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY as string);

function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setIsLoading(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required', // Handle success on this page instead of auto-redirecting
    });

    if (error) {
      setMessage(error.message || "An unexpected error occurred.");
    } else if (paymentIntent && paymentIntent.status === "succeeded") {
      setMessage("Payment succeeded!");
      // Navigate to success page using our existing logic
      router.push(`/checkout/success?session_id=${paymentIntent.id}`);
    } else {
      setMessage("Payment is processing...");
    }

    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <PaymentElement options={{ layout: "tabs" }} />
      </div>
      <button
        disabled={isLoading || !stripe || !elements}
        id="submit"
        className="w-full bg-black hover:bg-gray-900 text-white font-bold py-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isLoading ? "Processing..." : "Subscribe"}
      </button>
      {message && <div className="text-red-500 text-sm font-medium text-center">{message}</div>}
      <div className="text-center text-xs text-gray-400 mt-4 flex items-center justify-center gap-1">
        <Lock size={12} /> Payments are secure and encrypted.
      </div>
    </form>
  );
}

export default function CheckoutPage() {
  const [clientSecret, setClientSecret] = useState("");

  useEffect(() => {
    fetch("/api/create-payment-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 70000 }), // 700 INR in paise
    })
      .then((res) => res.json())
      .then((data) => setClientSecret(data.clientSecret));
  }, []);

  const appearance = {
    theme: 'flat',
    variables: {
      fontFamily: 'system-ui, sans-serif',
      colorPrimary: '#000000',
      borderRadius: '8px',
    },
  };
  const options = {
    clientSecret,
    appearance,
  };

  return (
    <div className="min-h-[80vh] bg-[#f9f9f9] -m-6 md:-m-10 p-6 md:p-10 text-black animate-in fade-in duration-500 font-sans">
      
      <div className="max-w-5xl mx-auto">
        <Link href="/subscription" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-black mb-8 transition-colors">
          <ArrowLeft size={16} /> Back to plans
        </Link>
        
        <div className="grid md:grid-cols-2 gap-12">
          
          {/* Left Column - Payment Details */}
          <div>
            <h1 className="text-3xl font-black mb-2 tracking-tight">Configure your plan</h1>
            <p className="text-gray-500 mb-8 font-medium">Complete your secure checkout to unlock Pro features.</p>
            
            <div className="mb-8">
              <h3 className="text-sm font-bold text-gray-800 mb-3">Plan details</h3>
              <div className="bg-white border-2 border-black rounded-xl p-4 flex justify-between items-center shadow-sm cursor-default">
                <div>
                  <div className="font-bold text-lg">SightGuard Pro</div>
                  <div className="text-sm text-gray-500 mt-0.5">Unlimited usage & Smart Hallway</div>
                </div>
                <div className="font-bold text-lg">₹700<span className="text-sm text-gray-500 font-normal">/month</span></div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-gray-800 mb-3">Pay with</h3>
              {clientSecret ? (
                <Elements stripe={stripePromise} options={options as unknown as StripeElementsOptions}>
                  <CheckoutForm />
                </Elements>
              ) : (
                <div className="h-64 bg-white rounded-2xl border border-gray-200 shadow-sm animate-pulse flex items-center justify-center">
                  <div className="text-gray-400 text-sm font-medium flex items-center gap-2">
                    <Lock size={16} /> Initializing secure connection...
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Summary */}
          <div>
            <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm sticky top-8">
              <h2 className="text-2xl font-black mb-6">Pro plan</h2>
              
              <div className="space-y-4 mb-8">
                <h3 className="text-sm font-bold text-gray-500">Top features</h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <Sparkles size={18} className="text-blue-500 shrink-0" />
                    <span className="text-sm font-medium text-gray-800">Smart Hallway AI Tracking</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 size={18} className="text-green-500 shrink-0" />
                    <span className="text-sm font-medium text-gray-800">Unlimited visual inventories</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Zap size={18} className="text-yellow-500 shrink-0" />
                    <span className="text-sm font-medium text-gray-800">Priority real-time processing</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ShieldCheck size={18} className="text-purple-500 shrink-0" />
                    <span className="text-sm font-medium text-gray-800">Advanced security heuristics</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-3 border-t border-gray-100 pt-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 font-medium">Monthly subscription</span>
                  <span className="font-bold text-gray-800">₹700.00</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 font-medium">Estimated tax</span>
                  <span className="font-bold text-gray-800">₹0.00</span>
                </div>
                <div className="flex justify-between font-black text-xl pt-4 border-t border-gray-100">
                  <span>Due today</span>
                  <span>₹700.00</span>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>

    </div>
  );
}
