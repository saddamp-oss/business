"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

interface OrderItemInput {
  productId: string;
  quantity: number;
}

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }
}

export async function createOrder(formData: FormData) {
  await requireAdmin();

  const customerId = String(formData.get("customerId") ?? "").trim();
  const itemsJson = String(formData.get("items") ?? "[]");

  if (!customerId) {
    throw new Error("Customer is required");
  }

  let items: OrderItemInput[];
  try {
    items = JSON.parse(itemsJson);
  } catch {
    throw new Error("Invalid order items");
  }

  const validItems = items.filter(item => item.productId && item.quantity > 0);
  if (validItems.length === 0) {
    throw new Error("At least one product is required");
  }

  const products = await prisma.product.findMany({
    where: { id: { in: validItems.map(item => item.productId) } }
  });

  const productMap = new Map(products.map(p => [p.id, p]));

  let total = 0;
  const orderItemsData = validItems.map(item => {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error(`Product not found: ${item.productId}`);
    }
    const lineTotal = product.price * item.quantity;
    total += lineTotal;
    return {
      productId: item.productId,
      quantity: item.quantity,
      price: product.price
    };
  });

  await prisma.order.create({
    data: {
      customerId,
      total,
      items: {
        create: orderItemsData
      }
    }
  });

  revalidatePath("/admin/orders");
  redirect("/admin/orders");
}

export async function deleteOrder(id: string) {
  await requireAdmin();

  await prisma.$transaction(async (tx) => {
    await tx.orderItem.deleteMany({
      where: { orderId: id }
    });

    await tx.order.delete({
      where: { id }
    });
  });

  revalidatePath("/admin/orders");
}
