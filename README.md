# Repair & Warranty Passport

Run with Node.js LTS and npm in PowerShell.

```powershell
npm.cmd install
Copy-Item .env.example .env.local
notepad .env.local
npm.cmd run dev
```


Set a unique owner password of at least 16 characters in `.env.local` before starting the server. Open http://localhost:3000 and choose **Owner dashboard**. The sample passport is at `/passport/sample`.

Register a product to create a public passport with its warranty dates. Under **QR label**, generate and download a PNG for the product. Set `PASSPORT_URL` to the HTTPS deployment origin before printing labels for use outside your development machine. A QR label generated from localhost only works on the machine running the app.

Manual PDFs are public and receipts are private. Repairs stay private unless you select the sharing checkbox. Public passports are accessible to anyone with the link. Serial numbers are visible only to the owner.

This is a single-owner app. Use a single persistent Node.js instance and back up `.passport-data` or set `PASSPORT_DATA_DIR` to a persistent writable volume. Set the deployment origin in `PASSPORT_URL` and use HTTPS when hosting publicly.

```powershell
npm.cmd run build
npm.cmd start
```

