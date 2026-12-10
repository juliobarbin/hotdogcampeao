import { SectionTitle } from "@/components/public/SectionTitle";
import { formatPhoneDisplay, siteConfig } from "@/lib/site";
import { buildWhatsAppLink, genericOrderMessage } from "@/lib/whatsapp";

export function Contact() {
  const mapQuery = encodeURIComponent(siteConfig.address.full);
  const mapSrc = `https://www.google.com/maps?q=${mapQuery}&output=embed`;

  return (
    <section
      id="contato"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 md:px-6 md:py-24"
      aria-labelledby="contato-title"
    >
      <SectionTitle id="contato-title" eyebrow="Onde estamos">
        Chama no Zap
      </SectionTitle>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div>
            <h3 className="font-display text-xl text-gold">Endereço</h3>
            <p className="mt-2 text-cream/80">{siteConfig.address.full}</p>
          </div>

          <div>
            <h3 className="font-display text-xl text-gold">WhatsApp</h3>
            <ul className="mt-3 space-y-2">
              <li>
                <a
                  href={buildWhatsAppLink(
                    genericOrderMessage(),
                    siteConfig.whatsapp.primary,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-cream underline decoration-ketchup underline-offset-4 hover:text-gold"
                >
                  {siteConfig.whatsapp.primaryLabel}:{" "}
                  {formatPhoneDisplay(siteConfig.whatsapp.primary)}
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppLink(
                    genericOrderMessage(),
                    siteConfig.whatsapp.secondary,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-cream underline decoration-ketchup underline-offset-4 hover:text-gold"
                >
                  {siteConfig.whatsapp.secondaryLabel}:{" "}
                  {formatPhoneDisplay(siteConfig.whatsapp.secondary)}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xl text-gold">Instagram</h3>
            <a
              href={siteConfig.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block font-bold text-cream underline decoration-gold underline-offset-4 hover:text-gold"
            >
              {siteConfig.instagram.handle}
            </a>
          </div>

          <div>
            <h3 className="font-display text-xl text-gold">Horário</h3>
            <ul className="mt-2 space-y-1 text-cream/80">
              {siteConfig.hours.map((h) => (
                <li key={h.days}>
                  <strong className="text-cream">{h.days}:</strong>{" "}
                  {h.note
                    ? h.note
                    : `${h.opens} – ${h.closes}`}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-elevated">
          <iframe
            title="Mapa — Hot Dog Campeão"
            src={mapSrc}
            className="h-[320px] w-full border-0 md:h-full md:min-h-[380px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
