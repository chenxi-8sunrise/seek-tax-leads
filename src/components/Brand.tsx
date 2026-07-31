export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "brand--compact" : ""}`} aria-label="曦客 SEEK">
      <div className="brand__mark">
        <span>S</span>
        <i />
      </div>
      {!compact && (
        <div className="brand__copy">
          <strong>曦客</strong>
          <span>SEEK</span>
        </div>
      )}
    </div>
  );
}
