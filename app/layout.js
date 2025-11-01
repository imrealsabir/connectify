import "./globals.css";

export const metadata = {
  title: "Connectify - Connect Brands with Creators",
  description: "A marketplace connecting brands with creators for collaborations",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased bg-white text-gray-900">
        {children}
      </body>
    </html>
  );
}
