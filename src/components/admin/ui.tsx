import Link from "next/link";
import { isStatus, statusLabels, statusTone } from "@/lib/order-status";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl">{title}</h1>
        {description && <p className="mt-1 text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, children, className = "", actions }: { title?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <section className={`rounded-3xl border border-line bg-paper p-5 md:p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-4">
          {title && <h2 className="font-display text-lg">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatusPill({ status }: { status: string }) {
  if (!isStatus(status)) return <span className="rounded-full bg-line px-2.5 py-0.5 text-xs">{status}</span>;
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs ${statusTone[status]}`}>{statusLabels[status].ar}</span>;
}

export function Empty({ title, body, href, cta }: { title: string; body?: string; href?: string; cta?: string }) {
  return (
    <div className="girih rounded-3xl border border-dashed border-line bg-paper px-6 py-14 text-center">
      <p className="font-display text-xl text-plum-900">{title}</p>
      {body && <p className="mx-auto mt-2 max-w-md text-sm text-muted">{body}</p>}
      {href && cta && (
        <Link href={href} className="btn btn-primary mt-6 min-h-10 text-sm">
          {cta}
        </Link>
      )}
    </div>
  );
}

/** Responsive table wrapper: scrolls sideways inside itself on small screens. */
export function Table({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-3xl border border-line bg-paper">
      <table className="w-full min-w-[640px] text-start text-sm [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3 [&_th]:text-start [&_th]:font-normal [&_th]:text-muted [&_tbody_tr]:border-t [&_tbody_tr]:border-line [&_tbody_tr:hover]:bg-linen/60">
        {children}
      </table>
    </div>
  );
}

export const dateFmt = (d: Date) => new Intl.DateTimeFormat("ar-SA-u-nu-latn-ca-gregory", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Riyadh" }).format(d);
export const dayFmt = (d: Date) => new Intl.DateTimeFormat("ar-SA-u-nu-latn-ca-gregory", { dateStyle: "medium", timeZone: "Asia/Riyadh" }).format(d);
