import Link from "next/link";
export default function NotFound() {
  return (
    <main className="shell status-page">
      <Link className="status-brand title-2" href="/">
        Bakki Mahesh<span>.</span>
      </Link>
      <span className="caption-3">404 / A different direction</span>
      <h1 className="heading-1">
        A page yet
        <br />
        to be built.
      </h1>
      <p className="body-3">
        This page may have moved or hasn’t been published. There is plenty of
        work to explore back at the portfolio.
      </p>
      <Link className="button button-md" href="/">
        Return home
      </Link>
    </main>
  );
}
