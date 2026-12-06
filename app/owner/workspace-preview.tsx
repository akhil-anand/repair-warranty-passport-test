"use client";

import { useState } from "react";
import Link from "next/link";

type PreviewProduct = {
  name: string;
  model: string;
  purchased: string;
  expires: string;
  documents: { name: string; href?: string }[];
  repairs: { title: string; date: string }[];
  passport?: string;
};

export function WorkspacePreview({ products, today }: { products: PreviewProduct[]; today: string }) {
  const [selected, setSelected] = useState(0);
  const product = products[selected];
  const active = product.expires >= today;
  const date = (value: string) => new Intl.DateTimeFormat("en", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  }).format(new Date(value));

  return (
    <section className="panel owner-preview" aria-labelledby="preview-title">
      <div className="preview-header">
        <p className="eyebrow">SAMPLE DATA</p>
        <h2 id="preview-title">Explore the owner workspace</h2>
        <p>Choose a sample product to see its warranty, documents, and service history.</p>
      </div>
      <div className="form preview-selector">
        <label htmlFor="preview-product">Sample product</label>
        <select id="preview-product" value={selected} onChange={event => setSelected(Number(event.target.value))}>
          {products.map((item, index) => <option key={item.model} value={index}>{item.name} · {item.model}</option>)}
        </select>
      </div>
      <div className="preview-record" key={product.model}>
        <div className="product-head">
          <h3>{product.name}</h3>
          <span className={"badge " + (active ? "" : "badge-expired")}>{active ? "Under warranty" : "Warranty expired"}</span>
        </div>
        <dl className="preview-dates">
          <div><dt>Purchased</dt><dd>{date(product.purchased)}</dd></div>
          <div><dt>Warranty expiry</dt><dd>{date(product.expires)}</dd></div>
        </dl>
        <details>
          <summary>Documents ({product.documents.length})</summary>
          <ul className="records">{product.documents.map(document => <li key={document.name}>{document.href ? <a href={document.href}>{document.name}</a> : document.name}</li>)}</ul>
        </details>
        <details open>
          <summary>Repair history ({product.repairs.length})</summary>
          <ul className="records">{product.repairs.map(repair => <li key={repair.title}>
            <time dateTime={repair.date}>{date(repair.date)}</time><strong>{repair.title}</strong>
          </li>)}</ul>
        </details>
        {product.passport && <Link className="button secondary" href={product.passport}>Open sample public passport</Link>}
      </div>
    </section>
  );
}
