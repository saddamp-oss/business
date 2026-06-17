import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { updateProduct } from "../../actions";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      images: { take: 1 }
    }
  });

  if (!product) {
    notFound();
  }

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" }
  });

  const updateProductBound = updateProduct.bind(null, product.id);
  const imageUrl = product.images[0]?.url ?? "";

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: 32 }}>
      <h2>Edit Product</h2>
      <form action={updateProductBound} style={{ marginTop: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Name</label>
          <input type="text" name="name" defaultValue={product.name} required style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Slug</label>
          <input type="text" name="slug" defaultValue={product.slug} required style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Description</label>
          <textarea name="description" rows={4} defaultValue={product.description ?? ""} style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Price</label>
          <input type="number" name="price" step="0.01" min="0" defaultValue={product.price} required style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Stock</label>
          <input type="number" name="stock" min="0" defaultValue={product.stock} style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Category</label>
          <select name="categoryId" required defaultValue={product.categoryId} style={{ width: "100%", padding: 8, boxSizing: "border-box" }}>
            <option value="">Select a category</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Image URL</label>
          <input type="url" name="imageUrl" defaultValue={imageUrl} placeholder="https://example.com/image.jpg" style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" style={{ padding: "8px 16px", cursor: "pointer" }}>
            Save
          </button>
          <Link href="/admin/products" style={{ padding: "8px 16px", textDecoration: "none", color: "#333" }}>
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
