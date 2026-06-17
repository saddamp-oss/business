import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

interface OrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      customer: true,
      user: true,
      items: {
        include: { product: true }
      }
    }
  });

  if (!order) {
    notFound();
  }

  return (
    <div style={{ maxWidth: 800, margin: "auto", padding: 32 }}>
      <h2>Order Details</h2>
      <p><strong>Order ID:</strong> {order.id}</p>
      <p><strong>Status:</strong> {order.status}</p>
      <p><strong>Customer:</strong> {order.customer?.name || order.user?.email || "—"}</p>
      <p><strong>Total:</strong> ${order.total.toFixed(2)}</p>
      <p><strong>Created:</strong> {order.createdAt.toLocaleString()}</p>

      <h3 style={{ marginTop: 24 }}>Items</h3>
      {order.items.length === 0 ? (
        <p>No items.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #ddd", textAlign: "left" }}>
              <th style={{ padding: 8 }}>Product</th>
              <th style={{ padding: 8 }}>Price</th>
              <th style={{ padding: 8 }}>Quantity</th>
              <th style={{ padding: 8 }}>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map(item => (
              <tr key={item.id} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: 8 }}>{item.product.name}</td>
                <td style={{ padding: 8 }}>${item.price.toFixed(2)}</td>
                <td style={{ padding: 8 }}>{item.quantity}</td>
                <td style={{ padding: 8 }}>${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div style={{ marginTop: 24 }}>
        <Link href="/admin/orders" style={{ color: "#0070f3", textDecoration: "underline" }}>
          ← Back to Orders
        </Link>
      </div>
    </div>
  );
}
