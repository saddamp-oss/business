export default function UnauthorizedPage() {
  return (
    <div style={{ maxWidth: 400, margin: "auto", padding: 32, textAlign: "center" }}>
      <h2>Access Denied</h2>
      <p>You do not have permission to view this page.</p>
      <a href="/login" style={{ color: "blue", textDecoration: "underline" }}>
        Go to login
      </a>
    </div>
  );
}
