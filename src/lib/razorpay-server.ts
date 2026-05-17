import { createServerFn } from "@tanstack/react-start";
import Razorpay from "razorpay";
import crypto from "crypto";

// Initialize Razorpay conditionally so it doesn't break if env vars are missing
const getRazorpayInstance = () => {
  const key_id = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    throw new Error("Razorpay credentials are not configured on the server.");
  }

  return new Razorpay({
    key_id,
    key_secret,
  });
};

export const createRazorpayOrder = createServerFn({ method: "POST" })
  .handler(async ({ data: amountInRupees }: any) => {
    try {
      const razorpay = getRazorpayInstance();
      const options = {
        amount: amountInRupees * 100, // Razorpay expects amount in paise
        currency: "INR",
        receipt: `receipt_${Date.now()}`,
      };

      const order = await razorpay.orders.create(options);
      return { success: true, order };
    } catch (error: any) {
      console.error("Error creating Razorpay order:", error);
      return { success: false, error: error.message || "Failed to create order" };
    }
  });

export const verifyRazorpayPayment = createServerFn({ method: "POST" })
  .handler(async ({ data }: any) => {
    try {
      const key_secret = process.env.RAZORPAY_KEY_SECRET;
      if (!key_secret) throw new Error("Missing Razorpay secret on server.");

      const sign = data.razorpay_order_id + "|" + data.razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", key_secret)
        .update(sign.toString())
        .digest("hex");

      if (expectedSignature === data.razorpay_signature) {
        return { success: true, verified: true };
      } else {
        return { success: false, verified: false, error: "Invalid signature" };
      }
    } catch (error: any) {
      console.error("Payment verification error:", error);
      return { success: false, error: error.message };
    }
  });
