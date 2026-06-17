"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }
}

export async function createProduct(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim() || slugify(name);
  const description = String(formData.get("description") ?? "").trim() || null;
  const price = parseFloat(String(formData.get("price") ?? ""));
  const stock = parseInt(String(formData.get("stock") ?? "0"), 10);
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const imageUrl = String(formData.get("imageUrl") ?? "").trim() || null;

  if (!name || !slug || Number.isNaN(price) || !categoryId) {
    throw new Error("Name, slug, price, and category are required");
  }

  await prisma.product.create({
    data: {
      name,
      slug,
      description,
      price,
      stock: Number.isNaN(stock) ? 0 : stock,
      categoryId,
      images: imageUrl
        ? { create: { url: imageUrl } }
        : undefined
    }
  });

  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function updateProduct(id: string, formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim() || slugify(name);
  const description = String(formData.get("description") ?? "").trim() || null;
  const price = parseFloat(String(formData.get("price") ?? ""));
  const stock = parseInt(String(formData.get("stock") ?? "0"), 10);
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const imageUrl = String(formData.get("imageUrl") ?? "").trim() || null;

  if (!name || !slug || Number.isNaN(price) || !categoryId) {
    throw new Error("Name, slug, price, and category are required");
  }

  await prisma.$transaction(async (tx) => {
    await tx.productImage.deleteMany({
      where: { productId: id }
    });

    await tx.product.update({
      where: { id },
      data: {
        name,
        slug,
        description,
        price,
        stock: Number.isNaN(stock) ? 0 : stock,
        categoryId,
        images: imageUrl
          ? { create: { url: imageUrl } }
          : undefined
      }
    });
  });

  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function deleteProduct(id: string) {
  await requireAdmin();

  await prisma.$transaction(async (tx) => {
    await tx.productImage.deleteMany({
      where: { productId: id }
    });

    await tx.product.delete({
      where: { id }
    });
  });

  revalidatePath("/admin/products");
}
