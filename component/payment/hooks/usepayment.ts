import { useState } from "react";
import { createOrder, RazorpayErrorResponse, RazorpaySuccessResponse, verifyPayment } from "../api/payment.api";

export type PaymentStatus =
  | "idle"
  | "creating_order"
  | "opening_gateway"
  | "verifying"
  | "success"
  | "failed";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export const loadRazorpay = () => {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

export const usePayment = () => {
  const [status, setStatus] = useState<PaymentStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const startPayment = async () => {
    try {
      setError(null);
      setStatus("creating_order");

      // const order = await createOrder();    API call for geting order details

      const order = {
        order_id: "order_SMjX75stFSEJso",
        amount: 10000,
        currency: "INR"
      }

      setStatus("opening_gateway");

      const sdkLoaded = await loadRazorpay();
      if (!sdkLoaded) throw new Error("Razorpay SDK failed to load");

      const options = {
        key:process.env.NEXT_PUBLIC_RAZORPAY_KEY,
        amount: order.amount,
        currency: order.currency,
        // order_id: order.order_id,

        handler: async (response: RazorpaySuccessResponse) => {
          try {
            setStatus("verifying");

            // await verifyPayment({
            //   razorpay_payment_id: response.razorpay_payment_id,
            //   razorpay_order_id: response.razorpay_order_id,
            //   razorpay_signature: response.razorpay_signature,
            // });

            setStatus("success");
          } catch (err: unknown) {
            if(err instanceof Error){
                setError(err.message)
            }else{
                setError("Something went Wrong")
            }
            setStatus("failed");
          }
        },

        modal: {
          ondismiss: () => {
            setStatus("failed");
            setError("Payment cancelled by user");
          },
        },
      };

      const paymentObject = new window.Razorpay(options);

      paymentObject.on("payment.failed", function (response: RazorpayErrorResponse) {
        setError(response.error.description);
        setStatus("failed");
      });

      paymentObject.open();
    } catch (err: unknown) {
        if(err instanceof Error){
            setError(err.message);

        }else{
            setError("something Went Wrong")
        }
      setStatus("failed");
    }
  };

  return {
    startPayment,
    status,
    error,
  };
};