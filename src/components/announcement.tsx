import { IconStar } from "./icons";

export function Announcement({ text }: { text: string }) {
  const parts = text.split("·").map((s) => s.trim()).filter(Boolean);
  if (!parts.length) return null;
  return (
    <div className="bg-plum-900 text-plum-100 text-[0.82rem]">
      <div className="container-x flex min-h-9 items-center justify-center gap-3 py-1.5 text-center">
        {parts.map((p, i) => (
          <span key={i} className={`items-center gap-3 ${i > 0 ? "hidden sm:inline-flex" : "inline-flex"}`}>
            {i > 0 && <IconStar className="text-gold" />}
            {p}
          </span>
        ))}
      </div>
    </div>
  );
}
