import { Providers } from "./providers.jsx";
import NavbarClient from "./navbar-client.jsx";
import "../src/styles.css";

export const metadata = {
  metadataBase: new URL("https://skills.ourinc.com"),
  title: {
    template: "%s | OurInc AI Skills",
    default: "OurInc AI Skills — Expert AI Skills for Every Profession",
  },
  description:
    "622 proven AI skills encoded as Claude instructions — engineering, marketing, finance, design, legal, and more. Browse, copy, and deploy in seconds.",
  keywords: ["AI skills", "Claude", "prompt engineering", "AI tools", "productivity"],
  openGraph: {
    type: "website",
    siteName: "OurInc AI Skills",
    title: "OurInc AI Skills",
    description:
      "622 proven AI skills for every profession. Free and open source.",
    images: [{ url: "/og-default.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "OurInc AI Skills",
    description: "622 proven AI skills for every profession.",
  },
  icons: {
    icon: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' fill='%23FAFAF9'/><text x='16' y='23' text-anchor='middle' font-family='Inter,sans-serif' font-weight='700' font-size='20' fill='%2314b8a6'>S</text></svg>",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <NavbarClient />
          {children}
        </Providers>
      </body>
    </html>
  );
}
