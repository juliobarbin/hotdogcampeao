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
              className="mt-3 inline-flex items-center gap-3 rounded-full border border-gold/30 bg-ink-elevated px-4 py-3 font-bold text-gold transition hover:border-gold hover:bg-gold hover:text-ink"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.9.2 2.3.4.6.2 1 .5 1.5 1 .4.4.7.9 1 1.5.2.4.4 1.1.4 2.3.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.9-.4 2.3-.2.6-.5 1-1 1.5-.4.4-.9.7-1.5 1-.4.2-1.1.4-2.3.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.9-.2-2.3-.4-.6-.2-1-.5-1.5-1-.4-.4-.7-.9-1-1.5-.2-.4-.4-1.1-.4-2.3C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.2-1.9.4-2.3.2-.6.5-1 1-1.5.4-.4.9-.7 1.5-1 .4-.2 1.1-.4 2.3-.4C8.4 2.2 8.8 2.2 12 2.2Zm0 1.8c-3.2 0-3.5 0-4.8.1-1 .1-1.6.2-1.9.4-.5.2-.8.4-1.1.7-.3.3-.5.6-.7 1.1-.2.4-.3.9-.4 1.9-.1 1.2-.1 1.6-.1 4.8s0 3.5.1 4.8c.1 1 .2 1.6.4 1.9.2.5.4.8.7 1.1.3.3.6.5 1.1.7.4.2.9.3 1.9.4 1.2.1 1.6.1 4.8.1s3.5 0 4.8-.1c1-.1 1.6-.2 1.9-.4.5-.2.8-.4 1.1-.7.3-.3.5-.6.7-1.1.2-.4.3-.9.4-1.9.1-1.2.1-1.6.1-4.8s0-3.5-.1-4.8c-.1-1-.2-1.6-.4-1.9-.2-.5-.4-.8-.7-1.1-.3-.3-.6-.5-1.1-.7-.4-.2-.9-.3-1.9-.4-1.3-.1-1.6-.1-4.8-.1Zm0 3.1a5 5 0 1 1 0 9.9 5 5 0 0 1 0-9.9Zm0 1.8a3.2 3.2 0 1 0 0 6.3 3.2 3.2 0 0 0 0-6.3Zm6.4-.9a1.2 1.2 0 1 1-2.3 0 1.2 1.2 0 0 1 2.3 0Z" />
              </svg>
              {siteConfig.instagram.handle}
            </a>
            <p className="mt-2 text-sm text-muted">
              Stories, bastidores e novidades do cardápio.
            </p>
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
