import type { VercelRequest } from "@vercel/node";
import { createRemoteJWKSet, jwtVerify } from "jose";

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

function getJWKS() {
  if (!jwks) {
    const clerkDomain = process.env.CLERK_PUBLISHABLE_KEY?.replace("pk_test_", "").replace("pk_live_", "").replace(/\.$/, "");
    const jwksUrl = `https://${clerkDomain}/.well-known/jwks.json`;
    jwks = createRemoteJWKSet(new URL(jwksUrl));
  }
  return jwks;
}

export async function getUserId(req: VercelRequest): Promise<string | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7);
  try {
    const { payload } = await jwtVerify(token, getJWKS(), { algorithms: ["RS256"] });
    return (payload.sub as string) || null;
  } catch {
    return null;
  }
}
