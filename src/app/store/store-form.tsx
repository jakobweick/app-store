"use client";

import { useActionState, useState } from "react";
import { placeOrder, type OrderFormState } from "./actions";
import { COUNTRIES, PRODUCTS } from "./catalog";

const priceFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const inputClass =
  "w-full rounded-md border border-foreground/20 bg-background px-3 py-2";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm text-red-600 dark:text-red-400">
      {message}
    </p>
  );
}

function OrderForm({ onReset }: { onReset: () => void }) {
  const [state, formAction, pending] = useActionState<OrderFormState, FormData>(
    placeOrder,
    {},
  );
  const { errors = {}, values, placed } = state;

  const invalid = (key: keyof typeof errors) => ({
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
  });

  if (placed) {
    return (
      <div role="status" className="space-y-4">
        <p>
          Thank you for buying <strong>{placed.product}</strong>. The order is
          registered to {placed.email}.
        </p>
        <p>
          Your serial number: <code className="font-mono">{placed.serial}</code>
        </p>
        <p>
          {placed.emailed
            ? `We also emailed it to ${placed.email}.`
            : "We could not email it to you, so please save it now."}
        </p>
        <button type="button" onClick={onReset} className="underline">
          Place another order
        </button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <fieldset {...invalid("product")}>
        <legend className="mb-2 font-medium">Product</legend>
        <div className="space-y-2">
          {PRODUCTS.map((product) => (
            <label
              key={product.name}
              className="flex cursor-pointer items-center gap-3 rounded-md border border-foreground/20 px-3 py-3 has-checked:border-foreground"
            >
              <input
                type="radio"
                name="product"
                value={product.name}
                defaultChecked={values?.product === product.name}
                required
              />
              <span className="flex-1">{product.name}</span>
              <span>{priceFormat.format(product.price)}</span>
            </label>
          ))}
        </div>
        <FieldError id="product-error" message={errors.product} />
      </fieldset>

      <div>
        <label htmlFor="name" className="mb-1 block font-medium">
          Name
        </label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          maxLength={60}
          defaultValue={values?.name}
          required
          className={inputClass}
          {...invalid("name")}
        />
        <FieldError id="name-error" message={errors.name} />
      </div>

      <div>
        <label htmlFor="email" className="mb-1 block font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={values?.email}
          required
          className={inputClass}
          {...invalid("email")}
        />
        <FieldError id="email-error" message={errors.email} />
      </div>

      <div>
        <label htmlFor="country" className="mb-1 block font-medium">
          Country
        </label>
        <select
          // A select ignores a changed defaultValue, so remount it to refill.
          key={values?.country}
          id="country"
          name="country"
          autoComplete="country-name"
          defaultValue={values?.country ?? ""}
          required
          className={inputClass}
          {...invalid("country")}
        >
          <option value="" disabled>
            Select a country
          </option>
          {COUNTRIES.map((country) => (
            <option key={country}>{country}</option>
          ))}
        </select>
        <FieldError id="country-error" message={errors.country} />
      </div>

      <div>
        <label htmlFor="cardNumber" className="mb-1 block font-medium">
          Credit card number
        </label>
        <input
          id="cardNumber"
          name="cardNumber"
          inputMode="numeric"
          autoComplete="cc-number"
          // 16 digits plus the spaces people type between groups.
          maxLength={19}
          required
          className={inputClass}
          {...invalid("cardNumber")}
        />
        <FieldError id="cardNumber-error" message={errors.cardNumber} />
      </div>

      <div>
        <label htmlFor="cardExpirationDate" className="mb-1 block font-medium">
          Card expiration date
        </label>
        <input
          id="cardExpirationDate"
          name="cardExpirationDate"
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM/YY"
          pattern="(0[1-9]|1[0-2])/[0-9]{2}"
          title="MM/YY, for example 08/29"
          maxLength={5}
          required
          className={inputClass}
          {...invalid("cardExpirationDate")}
        />
        <FieldError
          id="cardExpirationDate-error"
          message={errors.cardExpirationDate}
        />
      </div>

      {state.message && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-foreground px-5 py-3 font-medium text-background disabled:opacity-50"
      >
        {pending ? "Placing order…" : "Buy now"}
      </button>
    </form>
  );
}

export function StoreForm() {
  // A new key remounts the form, which clears the previous order's state.
  const [attempt, setAttempt] = useState(0);
  return <OrderForm key={attempt} onReset={() => setAttempt(attempt + 1)} />;
}
