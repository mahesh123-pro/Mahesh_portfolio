export default function Loading() {
  return (
    <main
      className="route-skeleton"
      aria-label="Loading portfolio"
      role="status"
    >
      <div aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div aria-hidden="true" />
      <p className="sr-only">Loading the portfolio.</p>
    </main>
  );
}
