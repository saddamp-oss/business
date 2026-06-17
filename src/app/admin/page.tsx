import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function AdminPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/unauthorized");
  }

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: 32 }}>
      <h2>Admin Dashboard</h2>
      <p>Welcome, {session.user.email}.</p>
      <p>Role: {session.user.role}</p>
    </div>
  );
}
