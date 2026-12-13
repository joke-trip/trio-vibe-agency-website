export function WhatsAppFloat({ phone, lang }: { phone: string; lang: "en" | "ar" }) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  return <a className="whatsapp-float rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg" href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer">{lang === "ar" ? "واتساب" : "WhatsApp"}</a>;
}
