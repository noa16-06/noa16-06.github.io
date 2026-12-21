import "./globals.css";

export const metadata = {
  title: "Noa — Jr Developer",
  description: "Noa, also known as binary. Rust tools, systems programming in C, and hands-on security projects with my own devices.",
};

export const viewport = { themeColor: "#070e21" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
