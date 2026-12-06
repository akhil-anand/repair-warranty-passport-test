"use client";

import { useState } from "react";
import QRCode from "qrcode";
import Image from "next/image";

export function QRLabel({ path, base }: { path: string; base?: string }) {
  const [label, setLabel] = useState<{ url: string; image: string }>();
  const [error, setError] = useState(false);

  async function generate() {
    try {
      const url = new URL(path, base || window.location.origin).href;
      setLabel({ url, image: await QRCode.toDataURL(url, { width: 320, margin: 4 }) });
      setError(false);
    } catch {
      setError(true);
    }
  }

  return <div className="qr">
    {label ? <>
      <Image src={label.image} width={160} height={160} alt="QR code for this product passport" unoptimized />
      <a className="button secondary" href={label.image} download={path.split("/").pop() + "-qr.png"}>Download QR label</a>
      <a className="qr-url" href={label.url}>{label.url}</a>
    </> : <button type="button" className="button secondary" onClick={generate}>Generate QR code</button>}
    {error && <p className="notice error" role="alert">Could not generate the QR label. Check the passport URL and try again.</p>}
  </div>;
}

