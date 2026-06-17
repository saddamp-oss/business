import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deleteProduct } from "./actions";

export default async function ProductsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: true,
      images: { take: 1 }
    }
  });

  return (
    <div style={{ maxWidth: 900, margin: "auto", padding: 32 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2>Products</h2>
        <Link href="/admin/products/new" style={{ padding: "8px 16px", background: "#0070f3", color: "white", textDecoration: "none", borderRadius: 4 }}>
          New Product
        </Link>
      </div>

      {products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #ddd", textAlign: "left" }}>
              <th style={{ padding: 8 }}>Image</th>
              <th style={{ padding: 8 }}>Name</th>
              <th style={{ padding: 8 }}>Category</th>
              <th style={{ padding: 8 }}>Price</th>
              <th style={{ padding: 8 }}>Stock</th>
              <th style={{ padding: 8 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: 8 }}>
                  {product.images[0] ? (
                    <Image src={product.images[0].url} alt={product.name} width={48} height={48} style={{ objectFit: "cover", borderRadius: 4 }} />
                  ) : (
                    <span style={{ color: "#999" }}>No image</span>
                  )}
                </td>
                <td style={{ padding: 8 }}>{product.name}</td>
                <td style={{ padding: 8 }}>{product.category.name}</td>
                <td style={{ padding: 8 }}>${product.price.toFixed(2)}</td>
                <td style={{ padding: 8 }}>{product.stock}</td>
                <td style={{ padding: 8 }}>
                  <Link href={`/admin/products/${product.id}/edit`} style={{ marginRight: 8, color: "#0070f3", textDecoration: "underline" }}>
                    Edit
                  </Link>
                  <form action={deleteProduct.bind(null, product.id)} style={{ display: "inline" }}>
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
