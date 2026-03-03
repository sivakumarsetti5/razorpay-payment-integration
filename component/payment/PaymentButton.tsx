"use client"

import { usePayment } from "./hooks/usepayment";

const PaymentButton = () => {
  const { startPayment, status, error } = usePayment();

  const isLoading =
    status === "creating_order" ||
    status === "opening_gateway" ||
    status === "verifying";

  return (
    <div>
      <button
        onClick={startPayment}
        disabled={isLoading}
        className="px-6 py-2 bg-blue-600 text-white rounded"
      >
        {isLoading ? "Processing..." : "Pay Now"}
      </button>

      {status === "success" && (
        <p className="text-green-600 mt-2">
          Payment Successful 🎉
        </p>
      )}

      {status === "failed" && (
        <p className="text-red-600 mt-2">
          Payment Failed ❌
        </p>
      )}

      {error && (
        <p className="text-red-500 mt-1">
          {error}
        </p>
      )}
    </div>
  );
};

export default PaymentButton;