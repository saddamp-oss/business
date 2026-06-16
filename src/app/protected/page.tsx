"use client";
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function ProtectedPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status !== "loading" && !session) {
      router.push("/login");
    }
  }, [session, status, router]);

  if (status === "loading") return <div>Loading...</div>;
  if (!session) return null;

  return (
    <div style={{ maxWidth: 400, margin: "auto", padding: 32 }}>
      <h2>Protected Page</h2>
      <p>Welcome, {session.user?.email || "User"}!</p>
    </div>
  );
}
