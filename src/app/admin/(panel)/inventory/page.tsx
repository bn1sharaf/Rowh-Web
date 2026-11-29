import Link from "next/link";
import { adjustStock } from "@/app/admin/actions/inventory";
import { ActionForm, SubmitButton } from "@/components/admin/forms";
import { dateFmt, Empty, PageHeader, Panel, Table } from "@/components/admin/ui";
import { requirePage } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { lowStockThreshold } from "@/lib/settings";

export default async function InventoryPage() {
  const admin = await requirePage("inventory.view");
  const canAdjust = can(admin.role, "inventory.adjust");
  const [products, history, threshold] = await Promise.all([
    prisma.product.findMany({ orderBy: { nameAr: "asc" }, include: { variants: { orderBy: { sortOrder: "asc" } } } }),
    prisma.stockAdjustment.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { product: { select: { nameAr: true, variants: { select: { id: true, nameAr: true } } } } } }),
    lowStockThreshold(),
  ]);
  const rows = products.flatMap((p) =>
    p.variants.length
      ? p.variants.map((v) => ({ key: v.id, productId: p.id, variantId: v.id, name: p.nameAr, variant: v.nameAr, sku: v.sku, stock: v.stock, active: p.active && v.active }))
      : [{ key: p.id, productId: p.id, variantId: null as string | null, name: p.nameAr, variant: null as string | null, sku: p.sku, stock: p.stock, active: p.active }],
  );
  const tone = (n: number) => (n <= 0 ? "bg-[#b4424f]/10 text-[#8e2a36]" : n <= threshold ? "bg-[#f3e4c9] text-[#7a5a1f]" : "bg-[#e4ebdc] text-sage");

  return (
    <>
      <PageHeader title="المخزون" description={`يُعتبر المخزون منخفضاً عند ${threshold} قطع أو أقل. يمكن تغيير الحد من الإعدادات.`} />
      {rows.length ? (
        <Table>
          <thead>
            <tr>
              <th>المنتج</th>
              <th>SKU</th>
              <th>المتوفر</th>
              {canAdjust && <th>تعديل</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className={r.active ? "" : "opacity-60"}>
                <td>
                  <Link href={`/admin/products/${r.productId}`} className="hover:text-plum-700">
                    {r.name}
                  </Link>
                  {r.variant && <span className="block text-xs text-muted">{r.variant}</span>}
                  {!r.active && <span className="block text-xs text-muted">مخفي من المتجر</span>}
                </td>
                <td dir="ltr" className="text-end text-muted">
                  {r.sku}
                </td>
                <td>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs ${tone(r.stock)}`}>{r.stock <= 0 ? "نفد" : r.stock}</span>
                </td>
                {canAdjust && (
                  <td>
                    <ActionForm action={adjustStock} resetOnSuccess className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="productId" value={r.productId} />
                      {r.variantId && <input type="hidden" name="variantId" value={r.variantId} />}
                      <select name="mode" className="field min-h-9 w-auto py-1 text-sm" aria-label="نوع التعديل">
                        <option value="add">إضافة / خصم</option>
                        <option value="set">تعيين الكمية</option>
                      </select>
                      <input name="value" type="number" required className="field min-h-9 w-20 py-1 text-sm" aria-label="الكمية" placeholder="+5" dir="ltr" />
                      <input name="reason" className="field min-h-9 w-36 py-1 text-sm" placeholder="السبب" aria-label="السبب" />
                      <SubmitButton className="btn btn-outline min-h-9 px-3 text-xs" pendingText="…">
                        حفظ
                      </SubmitButton>
                    </ActionForm>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty title="لا توجد منتجات" href="/admin/products/new" cta="أضيفي منتجاً" />
      )}

      <Panel title="سجل حركة المخزون" className="mt-8">
        {history.length ? (
          <ul className="divide-y divide-line text-sm">
            {history.map((h) => (
              <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span>
                  {h.product.nameAr}
                  {h.variantId && <span className="text-muted"> · {h.product.variants.find((v) => v.id === h.variantId)?.nameAr}</span>}
                  <span className="ms-2 text-muted">{h.reason}</span>
                </span>
                <span className="flex items-center gap-3">
                  <span dir="ltr" className={h.change > 0 ? "text-sage" : "text-[#b4424f]"}>
                    {h.change > 0 ? `+${h.change}` : h.change}
                  </span>
                  <span className="text-muted">← {h.resulting}</span>
                  <span className="text-xs text-muted">
                    {h.by === "system" ? "المتجر" : h.by} · {dateFmt(h.createdAt)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">لا توجد حركات بعد.</p>
        )}
      </Panel>
    </>
  );
}
