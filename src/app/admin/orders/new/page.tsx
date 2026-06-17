import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import CreateOrderForm from "./CreateOrderForm";

export default async function NewOrderPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  const [customers, products] = await Promise.all([
    prisma.customer.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({ orderBy: { name: "asc" } })
  ]);

  return (
    <div style={{ maxWidth: 800, margin: "auto", padding: 32 }}>
      <h2>New Order</h2>
      <CreateOrderForm customers={customers} products={products} />
    </div>
  );
}
