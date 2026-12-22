import "./globals.css";

export const metadata = {
  title: "remsdigi — Digital Store Modern, Cepat & Aman",
  description:
    "Toko digital terpercaya untuk Aplikasi Premium, Kebutuhan Sosial Media, dan Topup Game & E-Wallet dengan verifikasi cepat dan riwayat lintas perangkat."
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
