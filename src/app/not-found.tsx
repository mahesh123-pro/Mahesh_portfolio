import Link from "next/link";
export default function NotFound() {
  return (
    <main className="shell status-page">
      <span className="eyebrow">404 / A DIFFERENT DIRECTION</span>
      <h1>This page isn’t here.</h1>
      <p>It may have moved, or hasn’t been published.</p>
      <Link className="button" href="/">
        Return home
      </Link>
    </main>
  );
}
