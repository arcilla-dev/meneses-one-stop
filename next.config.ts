import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));


module.exports = {
  //change this depending on the local host network you see after npm run dev
  allowedDevOrigins: ['10.230.22.145'],
}

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(projectRoot),
  },
  logging: {
    browserToTerminal: true,
  },
  /* config options here */
};

export default nextConfig;
