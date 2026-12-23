export function Logo({ className = "" }: { className?: string }) {
  return (
    <h1 className={`font-extrabold tracking-tight ${className}`}>
      <span className="text-(--color-text-primary)">Daylio</span>
      <span className="text-(--color-accent)">metry</span>
    </h1>
  );
}
