import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createProduct } from "../actions";

export default async function NewProductPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" }
  });

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: 32 }}>
      <h2>New Product</h2>
      <form action={createProduct} style={{ marginTop: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Name</label>
          <input type="text" name="name" required style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Slug</label>
          <input type="text" name="slug" style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Description</label>
          <textarea name="description" rows={4} style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Price</label>
          <input type="number" name="price" step="0.01" min="0" required style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Stock</label>
          <input type="number" name="stock" min="0" defaultValue="0" style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Category</label>
          <select name="categoryId" required style={{ width: "100%", padding: 8, boxSizing: "border-box" }}>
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
          <input type="url" name="imageUrl" placeholder="https://example.com/image.jpg" style={{ width: "100%", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" style={{ padding: "8px 16px", cursor: "pointer" }}>
            Create
          </button>
          <Link href="/admin/products" style={{ padding: "8px 16px", textDecoration: "none", color: "#333" }}>
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
