"use server";

import axios from "axios";
import { Order, type OrderErrors } from "@/models/order";
import { COUNTRIES, PRODUCTS } from "./catalog";
import { sendSerialEmail } from "./serial-email";

const API_URL = process.env.ORDERS_API_URL ?? "http://localhost:3001";

export interface OrderFormState {
  errors?: OrderErrors;
  message?: string;
  /** Sent back to refill the form. Card details are deliberately left out. */
  values?: { product: string; name: string; email: string; country: string };
  placed?: {
    product: string;
    serial: string;
    email: string;
    emailed: boolean;
  };
}

/** True for an MM/YY date whose month has not ended yet. */
function isFutureExpiry(value: string): boolean {
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value);
  if (!match) return false;
  // Month is 1-based here, so this is the start of the following month.
  return Date.UTC(2000 + Number(match[2]), Number(match[1])) > Date.now();
}

export async function placeOrder(
  _previous: OrderFormState,
  formData: FormData,
): Promise<OrderFormState> {
  const field = (key: string) => String(formData.get(key) ?? "").trim();

  const values = {
    product: field("product"),
    name: field("name"),
    email: field("email"),
    country: field("country"),
  };
  const cardNumber = field("cardNumber").replace(/[\s-]/g, "");
  const cardExpirationDate = field("cardExpirationDate");

  // The price comes from the catalog, never from the browser.
  const product = PRODUCTS.find((item) => item.name === values.product);

  const order = new Order({
    ...values,
    price: product?.price ?? 0,
    cardNumber,
    cardExpirationDate,
  });
  const errors = order.validate();

  if (!product) errors.product = "Choose a product";
  if (!values.name) errors.name = "Enter your name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Enter a valid email address";
  }
  if (!COUNTRIES.includes(values.country)) {
    errors.country = "Choose a country";
  }
  if (!/^\d{13,16}$/.test(cardNumber)) {
    errors.cardNumber = "Enter a card number of 13 to 16 digits";
  }
  if (!isFutureExpiry(cardExpirationDate)) {
    errors.cardExpirationDate = "Enter a current expiration date as MM/YY";
  }

  if (!product || Object.keys(errors).length > 0) {
    return { errors, values };
  }

  const suffix = crypto.randomUUID().replaceAll("-", "").toUpperCase();
  order.serial = `${product.serialPrefix}-${suffix.slice(0, 4)}-${suffix.slice(4, 8)}`;
  // Only the last four digits are ever stored.
  order.cardNumber = cardNumber.slice(-4).padStart(cardNumber.length, "*");

  try {
    await axios.post(`${API_URL}/orders`, order, {
      timeout: 5000,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(
      "Could not save order:",
      error instanceof Error ? error.message : error,
    );
    return { message: "Could not place your order. Please try again.", values };
  }

  const emailed = await sendSerialEmail({
    to: values.email,
    product: product.name,
    serial: order.serial,
  });

  return {
    placed: {
      product: product.name,
      serial: order.serial,
      email: values.email,
      emailed,
    },
  };
}
