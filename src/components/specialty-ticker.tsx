export function SpecialtyTicker() {
  return (
    <div className="specialty-ticker">
      <span className="sr-only">
        Web experiences, product interfaces, and cloud exploration.
      </span>
      <span aria-hidden="true" className="specialty-label">
        FOCUS
      </span>
      <span className="specialty-window" aria-hidden="true">
        <span>
          <b>Web experiences</b>
          <b>Product interfaces</b>
          <b>Cloud exploration</b>
          <b>Web experiences</b>
        </span>
      </span>
      <span aria-hidden="true" className="specialty-dot" />
    </div>
  );
}
