import Link from "next/link";
import { demo, demoManual, formatDate } from "@/lib/store";

import { ProductPassport } from './passport/product-passport';

export const revalidate = 3600;

export default function Home() {
  return (
    <main className="shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">REPAIR & WARRANTY PASSPORT</p>
          <h1>A passport for everything you own.</h1>
          <p>Keep warranty dates, manuals, and repair history together. Give each product a QR code that opens its shareable passport.</p>
          <div className="buttons">
            <Link className="button primary" href="/dashboard">Open owner dashboard</Link>
            <Link className="button ghost" href="#sample-passport">View sample passport</Link>
          </div>
        </div>
        <div className="hero-art">
          <div className="sample-card">
            <div className="sample-top"><span className="mark" aria-hidden="true">✳</span><span>Sample passport</span></div>
            <div className="sample-product"><span className="eyebrow">{demo.brand}</span><strong>{demo.name}</strong><span className="muted">Model {demo.model}</span></div>
            <div className="sample-bottom"><div><span className="muted">Warranty expires</span><strong>{formatDate(demo.expires)}</strong></div><span className="sample-shield" aria-hidden="true">✓</span></div>
          </div>
        </div>
      </section>
      <div className="passport" id="sample-passport">
        <ProductPassport product={demo} manuals={[demoManual]} sample embedded />
      </div>
    </main>
  );
}
