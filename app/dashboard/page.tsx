import Link from "next/link";
import { redirect } from "next/navigation";
import { logRepair, register, signOut, uploadDocument } from "@/app/actions";
import { isOwner } from "@/lib/session";
import { formatDate, readStore, warranty } from "@/lib/store";
import { QRLabel } from "./qr-label";

const messages: Record<string, string> = {
  registered: "Product registered. Its public passport and QR label are ready.",
  repair: "Repair saved.",
  uploaded: "Document uploaded.",
  invalid: "Check the required fields and make sure the warranty expiry follows the purchase date.",
  file: "Choose a valid PDF file up to 5 MB.",
};

export default async function Dashboard({ searchParams }: {
  searchParams: Promise<{ status?: string; q?: string | string[] }>;
}) {
  if (!(await isOwner())) redirect("/owner");
  const { status, q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const { products, documents } = readStore();
  const visibleProducts = products.filter(product =>
    [product.name, product.brand, product.model].some(value => value.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <main className="shell workspace dashboard">
      <section className="dashboard-banner" aria-labelledby="dashboard-title">
        <div>
          <h1 id="dashboard-title">Owner dashboard</h1>
          <p>Manage your product passports and keep service records together.</p>
        </div>
        <div className="buttons">
          <a className="button dashboard-add" href="#register-product">Register a product</a>
          <form action={signOut}><button className="button ghost" type="submit">Sign out</button></form>
        </div>
      </section>

      <dl className="dashboard-stats" aria-label="Product overview">
        <div><dt>Products</dt><dd>{products.length}</dd></div>
        <div><dt>Under warranty</dt><dd>{products.filter(product => warranty(product) === "Under warranty").length}</dd></div>
        <div><dt>Repairs logged</dt><dd>{products.reduce((total, product) => total + product.repairs.length, 0)}</dd></div>
      </dl>

      {status && Object.hasOwn(messages, status) && (
        <p className={status === "invalid" || status === "file" ? "notice error" : "notice"} role="status">{messages[status]}</p>
      )}

      <div className="dashboard-grid">
        <section className="collection" aria-labelledby="collection-title">
          <div className="collection-header">
            <h2 id="collection-title">Your products</h2>
            {products.length > 0 && <form className="dashboard-search" action="/dashboard" method="get">
              <label className="visually-hidden" htmlFor="product-search">Search by product, brand, or model</label>
              <input id="product-search" type="search" name="q" defaultValue={query} placeholder="Find a product" maxLength={100} />
              <button className="button secondary" type="submit">Search</button>
            </form>}
          </div>
          {!products.length && (
            <div className="panel empty dashboard-empty">
              <h3>No products yet</h3>
              <p>Register your first product to create its public passport and downloadable QR label.</p>
            </div>
          )}
          {products.length > 0 && visibleProducts.length === 0 && (
            <div className="panel empty dashboard-empty">
              <h3>No matching products</h3>
              <Link href="/dashboard">Clear search</Link>
            </div>
          )}
          {visibleProducts.map(product => {
            const files = documents.filter(file => file.product === product.id);
            const coverage = warranty(product);
            return (
              <article id={product.id} className="panel product dashboard-product" key={product.id}>
                <div className="product-head">
                  <div>
                    <p className="eyebrow">{product.brand}</p>
                    <h3>{product.name}</h3>
                    {product.model && <p>Model {product.model}</p>}
                  </div>
                  <span className={"badge " + (coverage === "Warranty expired" ? "badge-expired" : !product.expires ? "badge-neutral" : "")}>{coverage}</span>
                </div>

                <dl className="product-facts">
                  <div><dt>Purchased</dt><dd>{formatDate(product.purchased)}</dd></div>
                  <div><dt>Warranty expiry</dt><dd>{formatDate(product.expires)}</dd></div>
                  {product.serial && <div><dt>Serial number</dt><dd>{product.serial}</dd></div>}
                </dl>

                <Link className="button secondary" href={"/passport/" + product.id}>View public passport</Link>

                <div className="product-tools">
                  <details>
                    <summary>QR label</summary>
                    <QRLabel path={"/passport/" + product.id} base={process.env.PASSPORT_URL} />
                  </details>
                  <details>
                    <summary>Documents <span className="count">{files.length}</span></summary>
                    {files.length > 0 && <ul className="records">{files.map(file => (
                      <li key={file.id}><a href={"/files/" + file.id}>{file.name}</a><small>{file.kind === "manual" ? "Public manual" : "Private receipt"}</small></li>
                    ))}</ul>}
                    <form action={uploadDocument} className="form">
                      <input type="hidden" name="product" value={product.id} />
                      <label>Document type<select name="kind"><option value="manual">Manual (public)</option><option value="receipt">Receipt (private)</option></select></label>
                      <label>PDF file (up to 5 MB)<input required type="file" name="file" accept=".pdf,application/pdf" /></label>
                      <button className="button primary" type="submit">Upload document</button>
                    </form>
                  </details>
                  <details>
                    <summary>Repairs <span className="count">{product.repairs.length}</span></summary>
                    {product.repairs.length > 0 && <ul className="records">
                      {product.repairs.toSorted((a, b) => b.date.localeCompare(a.date)).map(repair => (
                        <li key={repair.id}>
                          <time dateTime={repair.date}>{formatDate(repair.date)} · {repair.public ? "Public" : "Private"}</time>
                          <strong>{repair.title}</strong>
                          {repair.details && <p>{repair.details}</p>}
                        </li>
                      ))}
                    </ul>}
                    <form action={logRepair} className="form">
                      <input type="hidden" name="product" value={product.id} />
                      <label>Repair title<input name="title" required maxLength={120} /></label>
                      <label>Service date<input name="date" type="date" required /></label>
                      <label>Repair notes<textarea name="details" rows={3} maxLength={1500} /></label>
                      <label className="check"><input type="checkbox" name="public" /> Show this repair on the public passport</label>
                      <button className="button primary" type="submit">Save repair</button>
                    </form>
                  </details>
                </div>
              </article>
            );
          })}
        </section>

        <section className="panel dashboard-register" id="register-product" aria-labelledby="register-title">
          <h2 id="register-title">Register a product</h2>
          <form action={register} className="form">
            <label>Product name<input name="name" required maxLength={100} placeholder="Barista Express" /></label>
            <label>Brand<input name="brand" required maxLength={80} /></label>
            <label>Model (optional)<input name="model" maxLength={80} /></label>
            <label>Serial number (optional, private)<input name="serial" maxLength={100} /></label>
            <label>Purchase date<input name="purchased" type="date" required /></label>
            <label>Warranty expiry (optional)<input name="expires" type="date" /></label>
            <button className="button primary" type="submit">Register product</button>
          </form>
        </section>
      </div>
    </main>
  );
}

