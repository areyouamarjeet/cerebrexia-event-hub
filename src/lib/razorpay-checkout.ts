type RazorpayOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  handler: () => void;
  modal: { ondismiss: () => void };
};

type RazorpayInstance = {
  open: () => void;
  on: (event: "payment.failed", callback: (response: { error?: { description?: string } }) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

let checkoutScript: Promise<void> | null = null;

function loadCheckoutScript() {
  if (window.Razorpay) return Promise.resolve();
  if (checkoutScript) return checkoutScript;
  checkoutScript = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      checkoutScript = null;
      reject(new Error("Razorpay Checkout could not load. Check your connection and try again."));
    };
    document.body.appendChild(script);
  });
  return checkoutScript;
}

export async function openRazorpayCheckout(options: RazorpayOptions, onFailure: (message: string) => void) {
  await loadCheckoutScript();
  if (!window.Razorpay) throw new Error("Razorpay Checkout is unavailable");
  const checkout = new window.Razorpay(options);
  checkout.on("payment.failed", (response) => {
    onFailure(response.error?.description ?? "Payment failed. Your order is still pending; you can try again.");
  });
  checkout.open();
}
