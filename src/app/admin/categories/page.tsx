import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deleteCategory } from "./actions";

export default async function CategoriesPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  const categories = await prisma.category.findMany({
    orderBy: { createdAt: "desc" }
  });

  return (
    <div style={{ maxWidth: 800, margin: "auto", padding: 32 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2>Categories</h2>
        <Link href="/admin/categories/new" style={{ padding: "8px 16px", background: "#0070f3", color: "white", textDecoration: "none", borderRadius: 4 }}>
          New Category
        </Link>
      </div>

      {categories.length === 0 ? (
        <p>No categories found.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #ddd", textAlign: "left" }}>
              <th style={{ padding: 8 }}>Name</th>
              <th style={{ padding: 8 }}>Slug</th>
              <th style={{ padding: 8 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(category => (
              <tr key={category.id} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: 8 }}>{category.name}</td>
                <td style={{ padding: 8 }}>{category.slug}</td>
                <td style={{ padding: 8 }}>
                  <Link href={`/admin/categories/${category.id}/edit`} style={{ marginRight: 8, color: "#0070f3", textDecoration: "underline" }}>
                    Edit
                  </Link>
                  <form action={deleteCategory.bind(null, category.id)} style={{ display: "inline" }}>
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
