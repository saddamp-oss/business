import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deleteCustomer } from "./actions";

export default async function CustomersPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  const customers = await prisma.customer.findMany({
    orderBy: { createdAt: "desc" }
  });

  return (
    <div style={{ maxWidth: 800, margin: "auto", padding: 32 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2>Customers</h2>
        <Link href="/admin/customers/new" style={{ padding: "8px 16px", background: "#0070f3", color: "white", textDecoration: "none", borderRadius: 4 }}>
          New Customer
        </Link>
      </div>

      {customers.length === 0 ? (
        <p>No customers found.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #ddd", textAlign: "left" }}>
              <th style={{ padding: 8 }}>Name</th>
              <th style={{ padding: 8 }}>Email</th>
              <th style={{ padding: 8 }}>Phone</th>
              <th style={{ padding: 8 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map(customer => (
              <tr key={customer.id} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: 8 }}>{customer.name}</td>
                <td style={{ padding: 8 }}>{customer.email}</td>
                <td style={{ padding: 8 }}>{customer.phone || "—"}</td>
                <td style={{ padding: 8 }}>
                  <Link href={`/admin/customers/${customer.id}/edit`} style={{ marginRight: 8, color: "#0070f3", textDecoration: "underline" }}>
                    Edit
                  </Link>
                  <form action={deleteCustomer.bind(null, customer.id)} style={{ display: "inline" }}>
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
