/** The Fillinn icon: a tiny pixel form being filled in, on a rounded orange tile. Same artwork as the favicon (brand/fillin-icon.svg). */
export function Mark({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" width={size} height={size} className={className}>
      <rect width="16" height="16" rx="3.6" fill="#ff5b14" />
      <g shapeRendering="crispEdges"><path fill="#17150f" d="M3 2h10v1h-10zM3 3h1v1h-1zM12 3h2v1h-2zM3 4h1v1h-1zM5 4h4v1h-4zM12 4h2v1h-2zM3 5h1v1h-1zM12 5h2v1h-2zM3 6h1v1h-1zM5 6h6v1h-6zM12 6h2v1h-2zM3 7h1v1h-1zM12 7h2v1h-2zM3 8h1v1h-1zM5 8h4v1h-4zM12 8h2v1h-2zM3 9h1v1h-1zM12 9h2v1h-2zM3 10h1v1h-1zM12 10h2v1h-2zM3 11h1v1h-1zM12 11h2v1h-2zM3 12h1v1h-1zM12 12h2v1h-2zM3 13h11v1h-11zM4 14h10v1h-10z"/><path fill="#fffdf8" d="M4 3h8v1h-8zM4 4h1v1h-1zM9 4h3v1h-3zM4 5h8v1h-8zM4 6h1v1h-1zM11 6h1v1h-1zM4 7h5v1h-5zM10 7h2v1h-2zM4 8h1v1h-1zM10 8h2v1h-2zM4 9h5v1h-5zM10 9h2v1h-2zM4 10h1v1h-1zM11 10h1v1h-1zM4 11h8v1h-8zM4 12h8v1h-8z"/><path fill="#ff4fa3" d="M9 7h1v1h-1zM9 8h1v1h-1zM9 9h1v1h-1z"/><path fill="#d9d4c8" d="M5 10h6v1h-6z"/></g>
    </svg>
  );
}
