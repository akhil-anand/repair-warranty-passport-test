import { ProductPassport } from "../product-passport";
import { notFound } from "next/navigation";
import { demo, demoManual, readStore } from "@/lib/store";

export default async function Passport({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = readStore();
  const product = id === demo.id ? demo : store.products.find(item => item.id === id);
  if (!product) notFound();
  const manuals = id === demo.id ? [demoManual] : store.documents
    .filter(file => file.product === id && file.kind === "manual")
    .map(file => ({ name: file.name, href: "/files/" + file.id }));
  return (
    <main className="shell passport">
      <ProductPassport product={product} manuals={manuals} sample={id === demo.id} />
    </main>
  );
}
