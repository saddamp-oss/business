import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { createCustomer } from "../actions";

export default async function NewCustomerPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: 32 }}>
      <h2>New Customer</h2>
      <form action={createCustomer} style={{ marginTop: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Name</label>
          <input type="text" name="name" required style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Email</label>
          <input type="email" name="email" required style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Phone</label>
          <input type="tel" name="phone" style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" style={{ padding: "8px 16px", cursor: "pointer" }}>
            Create
          </button>
          <Link href="/admin/customers" style={{ padding: "8px 16px", textDecoration: "none", color: "#333" }}>
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
