import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deleteOrder } from "./actions";

export default async function OrdersPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      customer: true,
      user: true,
      items: {
        include: { product: true }
      }
    }
  });

  return (
    <div style={{ maxWidth: 900, margin: "auto", padding: 32 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2>Orders</h2>
        <Link href="/admin/orders/new" style={{ padding: "8px 16px", background: "#0070f3", color: "white", textDecoration: "none", borderRadius: 4 }}>
          New Order
        </Link>
      </div>

      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #ddd", textAlign: "left" }}>
              <th style={{ padding: 8 }}>Order ID</th>
              <th style={{ padding: 8 }}>Customer</th>
              <th style={{ padding: 8 }}>Status</th>
              <th style={{ padding: 8 }}>Items</th>
              <th style={{ padding: 8 }}>Total</th>
              <th style={{ padding: 8 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: 8 }}>{order.id.slice(0, 8)}...</td>
                <td style={{ padding: 8 }}>{order.customer?.name || order.user?.email || "—"}</td>
                <td style={{ padding: 8 }}>{order.status}</td>
                <td style={{ padding: 8 }}>{order.items.length}</td>
                <td style={{ padding: 8 }}>${order.total.toFixed(2)}</td>
                <td style={{ padding: 8 }}>
                  <Link href={`/admin/orders/${order.id}`} style={{ marginRight: 8, color: "#0070f3", textDecoration: "underline" }}>
                    View
                  </Link>
                  <form action={deleteOrder.bind(null, order.id)} style={{ display: "inline" }}>
                    <button type="submit" style={{ color: "red", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}>
                      Delete
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div style={{ marginTop: 16 }}>
        <Link href="/admin" style={{ color: "#0070f3", textDecoration: "underline" }}>
          ← Back to Admin
        </Link>
      </div>
    </div>
  );
}
