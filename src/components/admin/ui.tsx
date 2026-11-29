import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { statusLabel, statusTone } from "@/lib/constants";

export function PageHeader({ title, description, actions, back }: { title: string; description?: string; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back && <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-sm text-ink-muted hover:text-plum-700"><Icon name="arrowR" className="h-4 w-4" /> {back.label}</Link>}
        <h1 className="font-display text-[28px] leading-tight text-plum-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const TONES: Record<string, string> = {
  plum: "bg-plum-50 text-plum-700 ring-plum-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  blue: "bg-blue-50 text-blue-700 ring-blue-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  teal: "bg-teal-50 text-teal-700 ring-teal-200",
  sky: "bg-sky-50 text-sky-700 ring-sky-200",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  red: "bg-red-50 text-red-700 ring-red-200",
  gray: "bg-gray-100 text-gray-600 ring-gray-200",
};
export function Badge({ tone = "plum", children }: { tone?: string; children: React.ReactNode }) {
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[tone] ?? TONES.plum}`}>{children}</span>;
}
export const StatusBadge = ({ status }: { status: string }) => <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge>;

export function Card({ title, actions, children, className = "", pad = true }: { title?: string; actions?: React.ReactNode; children: React.ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={`rounded-2xl border border-sand-200 bg-white ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-sand-200 px-5 py-3.5">
          <h2 className="font-medium text-ink">{title}</h2>
          {actions}
        </div>
      )}
      <div className={pad ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function Empty({ icon = "box", title, body, action }: { icon?: string; title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-plum-50 text-plum-400"><Icon name={icon} className="h-7 w-7" /></span>
      <p className="mt-4 font-medium text-ink">{title}</p>
      {body && <p className="mt-1 max-w-sm text-sm text-ink-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Table({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm [&_td]:px-4 [&_td]:py-3 [&_th]:whitespace-nowrap [&_th]:bg-sand/60 [&_th]:px-4 [&_th]:py-2.5 [&_th]:text-right [&_th]:text-xs [&_th]:font-medium [&_th]:text-ink-muted [&_tr]:border-b [&_tr]:border-sand-200 [&_tbody_tr:hover]:bg-ivory">{children}</table></div>;
}

export function Pager({ page, pages, query }: { page: number; pages: number; query: Record<string, string | undefined> }) {
  if (pages <= 1) return null;
  const href = (p: number) => "?" + new URLSearchParams(Object.entries({ ...query, page: String(p) }).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <div className="flex items-center justify-between border-t border-sand-200 px-4 py-3 text-sm">
      <span className="text-ink-muted">صفحة {page} من {pages}</span>
      <div className="flex gap-2">
        {page > 1 && <Link href={href(page - 1)} className="rounded-lg border border-sand-300 px-3 py-1.5 hover:bg-sand">السابق</Link>}
        {page < pages && <Link href={href(page + 1)} className="rounded-lg border border-sand-300 px-3 py-1.5 hover:bg-sand">التالي</Link>}
      </div>
    </div>
  );
}

export const abtn = "inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed";
export const abtnPrimary = `${abtn} bg-plum-700 text-white hover:bg-plum-800`;
export const abtnOutline = `${abtn} border border-sand-300 bg-white text-ink hover:border-plum-300 hover:text-plum-700`;
export const abtnDanger = `${abtn} border border-red-200 bg-white text-red-600 hover:bg-red-50`;
export const ainput = "w-full rounded-xl border border-sand-300 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-plum-500 focus:outline-none focus:ring-4 focus:ring-plum-100";
export const alabel = "mb-1.5 block text-[13px] font-medium text-ink-soft";
