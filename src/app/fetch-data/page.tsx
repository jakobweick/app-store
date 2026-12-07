import axios from "axios";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import type { OrderData } from "@/models/order";

export const metadata: Metadata = {
  title: "Orders",
};

const API_URL = process.env.ORDERS_API_URL ?? "http://localhost:3001";

const priceFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

async function getOrders(): Promise<OrderData[] | null> {
  // Fetch on each request, never while prerendering at build time.
  await connection();

  try {
    const { data } = await axios.get<OrderData[]>(`${API_URL}/orders`, {
      timeout: 5000,
    });
    return data;
  } catch (error) {
    console.error(
      "Could not load orders:",
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}

async function OrderList() {
  const orders = await getOrders();

  if (!orders) {
    return (
      <p role="alert">
        Could not load orders. Is the API running? Start it with{" "}
        <code className="font-mono">npm run api</code>.
      </p>
    );
  }

  if (orders.length === 0) {
    return <p>No orders yet.</p>;
  }

  return (
    <ul className="divide-y divide-foreground/10">
      {orders.map((order) => (
        <li key={order.id} className="flex justify-between gap-4 py-4">
          <div>
            <p className="font-medium">{order.product}</p>
            <p className="text-sm text-foreground/60">
              {order.name} · {order.country}
            </p>
          </div>
          <div className="text-right">
            <p className="font-medium">{priceFormat.format(order.price)}</p>
            {order.date && (
              <p className="text-sm text-foreground/60">
                {dateFormat.format(new Date(order.date))}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function FetchDataPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-12">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Orders</h1>
      <Suspense fallback={<p>Loading orders…</p>}>
        <OrderList />
      </Suspense>
    </main>
  );
}
