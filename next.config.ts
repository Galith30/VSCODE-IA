import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Avec « npm run dev », Next.js écrit sinon dans le terminal ce que reçoit
  // chaque action : un mot de passe ou un code y apparaîtrait.
  logging: { serverFunctions: false },
};

export default nextConfig;
