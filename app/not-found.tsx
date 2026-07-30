import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-24">
      <p className="label-mono mb-3 text-accent">404</p>
      <h1 className="text-3xl font-semibold">This page does not exist</h1>
      <Link
        href="/"
        className="mt-6 inline-block font-mono text-sm text-accent hover:underline"
      >
        ← Back home
      </Link>
    </div>
  );
}
