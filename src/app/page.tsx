import { Header } from "@/components/public/Header";
import { Hero } from "@/components/public/Hero";
import { LiveMenu } from "@/components/public/LiveMenu";
import { Testimonials } from "@/components/public/Testimonials";
import { OrderHow } from "@/components/public/OrderHow";
import { About } from "@/components/public/About";
import { Contact } from "@/components/public/Contact";
import { Footer } from "@/components/public/Footer";
import { PublicShell } from "@/components/public/cart/PublicShell";
import { JsonLd } from "@/components/public/JsonLd";
import { getPublicComplements, getPublicMenu } from "@/lib/menu";

/** Sempre fresco: preço/produto mudam no admin sem rebuild. */
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [menu, complements] = await Promise.all([
    getPublicMenu(),
    getPublicComplements(),
  ]);

  return (
    <PublicShell>
      <div className="site-atmosphere relative">
        <JsonLd menu={menu} />
        <Header />
        <main>
          <Hero />
          <LiveMenu initialMenu={menu} initialComplements={complements} />
          <Testimonials />
          <OrderHow />
          <About />
          <Contact />
        </main>
        <Footer />
      </div>
    </PublicShell>
  );
}
