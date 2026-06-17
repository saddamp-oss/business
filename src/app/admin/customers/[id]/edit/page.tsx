import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { updateCustomer } from "../../actions";

interface EditCustomerPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCustomerPage({ params }: EditCustomerPageProps) {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  const { id } = await params;
  const customer = await prisma.customer.findUnique({
    where: { id }
  });

  if (!customer) {
    notFound();
  }

  const updateCustomerBound = updateCustomer.bind(null, customer.id);

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: 32 }}>
      <h2>Edit Customer</h2>
      <form action={updateCustomerBound} style={{ marginTop: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Name</label>
          <input type="text" name="name" defaultValue={customer.name} required style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Email</label>
          <input type="email" name="email" defaultValue={customer.email} required style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Phone</label>
          <input type="tel" name="phone" defaultValue={customer.phone ?? ""} style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" style={{ padding: "8px 16px", cursor: "pointer" }}>
            Save
          </button>
          <Link href="/admin/customers" style={{ padding: "8px 16px", textDecoration: "none", color: "#333" }}>
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
