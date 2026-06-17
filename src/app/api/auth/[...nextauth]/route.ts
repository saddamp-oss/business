import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

// MVP: In-memory user for demo only
const users = [
  { id: "1", email: "user@example.com", password: bcrypt.hashSync("password123", 10) }
];

const { handlers } = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const email = String(credentials.email);
        const password = String(credentials.password);
        const user = users.find(u => u.email === email);
        if (user && bcrypt.compareSync(password, user.password)) {
          return { id: user.id, email: user.email };
        }
        return null;
      }
    })
  ],
  session: { strategy: "jwt" },
  jwt: {},
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
  pages: {
    signIn: "/login"
  }
});

export const { GET, POST } = handlers;
