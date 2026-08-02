/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Spike for Phase 3 RAG: keep onnxruntime-node un-bundled by webpack (it ships
  // native .node binaries) and drop the darwin/win32 prebuilds plus the WASM
  // fallback package so only the linux binary Vercel's build target needs ships.
  serverExternalPackages: ["onnxruntime-node"],
  outputFileTracingExcludes: {
    "*": [
      "**/onnxruntime-node/bin/napi-v6/{win32,darwin}/**",
      "**/onnxruntime-web/**",
      // sharp is a hard dependency of @huggingface/transformers for its vision
      // (RawImage) utilities, unused by the text-only feature-extraction
      // pipeline this route calls. Vercel's own image infra covers next/image,
      // so no route in this app needs the local sharp binary.
      "**/node_modules/sharp/**",
      "**/node_modules/@img/**",
    ],
  },
  images: {
    // AVIF first: the hero portrait is a transparent cut-out and AVIF keeps the
    // alpha channel at roughly a third of the WebP byte cost at 320px.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
};

export default nextConfig;
