// The two illustration sheets each contain four independent 3:2 paintings.
export function LessonArt({ art, className = "", base = "/lessons/" }: { art: number; className?: string; base?: string }) {
  return (
    <span aria-hidden="true" className={`relative block overflow-hidden bg-sky-soft ${className}`}>
      <span
        className="absolute top-1/2 left-1/2 aspect-[3/2] min-h-full min-w-full -translate-x-1/2 -translate-y-1/2 bg-no-repeat"
        style={{
          backgroundImage: `url(${base}trail-${Math.floor(art / 4)}.webp)`,
          backgroundSize: "202% 202%",
          backgroundPosition: `${art % 2 ? 99.5 : 0.5}% ${art % 4 >= 2 ? 99.5 : 0.5}%`,
        }}
      />
    </span>
  );
}
