import { formatDate, warranty, type Product } from "@/lib/store";

export function ProductPassport({ product, manuals, sample = false, embedded = false }: {
  product: Product;
  manuals: { name: string; href: string }[];
  sample?: boolean;
  embedded?: boolean;
}) {
  const Title = embedded ? "h2" : "h1";
  const SectionTitle = embedded ? "h3" : "h2";
  const repairs = product.repairs.filter(repair => repair.public).toSorted((a, b) => b.date.localeCompare(a.date));

  return (
    <section aria-labelledby="passport-product">
      <section className="passport-header">
        <p className="eyebrow">{sample ? "SAMPLE PRODUCT PASSPORT" : "PUBLIC PRODUCT PASSPORT"}</p>
        <Title id="passport-product">{product.name}</Title>
        <p>{product.brand}{product.model && " · " + product.model}</p>
      </section>
      <div className="passport-grid">
        <section className="panel">
          <SectionTitle>Warranty coverage</SectionTitle><span className="badge">{warranty(product)}</span>
          <dl><div><dt>Purchase date</dt><dd>{formatDate(product.purchased)}</dd></div><div><dt>Warranty expiry</dt><dd>{formatDate(product.expires)}</dd></div></dl>
        </section>
        <section className="panel">
          <SectionTitle>Product manuals</SectionTitle>
          {manuals.length ? <ul className="records">{manuals.map(file => <li key={file.href}><a href={file.href}>{file.name}</a></li>)}</ul> : <p>No manuals have been added.</p>}
        </section>
        <section className="panel full">
          <SectionTitle>Repair history</SectionTitle>
          {repairs.length ? <ul className="records">{repairs.map(repair => <li key={repair.id}>
            <time dateTime={repair.date}>{formatDate(repair.date)}</time><strong>{repair.title}</strong>{repair.details && <p>{repair.details}</p>}
          </li>)}</ul> : <p>No repairs have been shared.</p>}
        </section>
      </div>
    </section>
  );
}
