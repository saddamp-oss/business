import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { updateCategory } from "../../actions";

interface EditCategoryPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCategoryPage({ params }: EditCategoryPageProps) {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  const { id } = await params;
  const category = await prisma.category.findUnique({
    where: { id }
  });

  if (!category) {
    notFound();
  }

  const updateCategoryBound = updateCategory.bind(null, category.id);

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: 32 }}>
      <h2>Edit Category</h2>
      <form action={updateCategoryBound} style={{ marginTop: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Name</label>
          <input
            type="text"
            name="name"
            defaultValue={category.name}
            required
            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 4 }}>Slug</label>
          <input
            type="text"
            name="slug"
            defaultValue={category.slug}
            required
            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
          />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" style={{ padding: "8px 16px", cursor: "pointer" }}>
            Save
          </button>
          <Link href="/admin/categories" style={{ padding: "8px 16px", textDecoration: "none", color: "#333" }}>
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
