import { Icon } from "@/components/ui/Icon";
export function WhatsAppFloat({ number }: { number: string }) {
  if (!number) return null;
  return (
    <a href={`https://wa.me/${number}`} target="_blank" rel="noopener" aria-label="تواصلي معنا عبر واتساب" className="no-print fixed bottom-5 left-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-[#1f9e55] text-white shadow-lift transition hover:scale-105">
      <Icon name="whatsapp" className="h-6 w-6" />
    </a>
  );
}
