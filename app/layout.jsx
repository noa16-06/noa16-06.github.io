import "./globals.css";

export const metadata = {
  title: "Noa — Software Developer",
  description: "Noa, also known as binary. Rust developer tools, Linux projects and interactive 3D models inspired by science and computer science.",
};

export const viewport = { themeColor: "#070e21" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
