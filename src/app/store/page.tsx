import type { Metadata } from "next";
import { StoreForm } from "./store-form";

export const metadata: Metadata = {
  title: "Store",
};

export default function StorePage() {
  return (
    <main className="mx-auto w-full max-w-md px-6 py-12">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Store</h1>
      <StoreForm />
    </main>
  );
}
