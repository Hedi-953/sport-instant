import "./globals.css";
import Link from "next/link";
import Providers from "@/components/Providers";
import CountryPicker from "@/components/CountryPicker";
import Ad, { AnchorAd } from "@/components/Ad";
import ConsentProvider, { ManageCookies } from "@/components/Consent";
import { RG } from "@/lib/config";

export const metadata = {
  title: { default: "Sport Instant", template: "%s · Sport Instant" },
  description: "Résultats sportifs en direct, chaînes TV par pays, temps forts, compositions, comparateur de cotes et pronos gratuits entre amis.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" />
      </head>
      <body>
        <Providers>
          <ConsentProvider>
          <div className="wrap"><Ad place="top" className="lb" title="Publicité 728 × 90" text="Bannière haut de page" /></div>
          <header>
            <div className="wrap">
              <nav>
                <Link className="logo" href="/">SPORT<span>INSTANT</span></Link>
                <div className="links">
                  <Link href="/#matchs">Matchs du jour</Link>
                  <Link href="/pronos">Pronos entre amis</Link>
                  <Link href="/articles">Articles</Link>
                </div>
                <CountryPicker />
              </nav>
            </div>
          </header>
          {children}
          <footer className="band">
            <div className="wrap">
              <span>© Sport Instant · {RG}</span>
              <span className="flinks">
                <Link href="/legal/mentions-legales">Mentions légales</Link>
                <Link href="/legal/confidentialite">Confidentialité</Link>
                <Link href="/legal/cookies">Cookies</Link>
                <Link href="/legal/cgu-pronos">Règlement des pronos</Link>
                <Link href="/legal/jeu-responsable">Jeu responsable</Link>
                <ManageCookies />
              </span>
            </div>
          </footer>
          <AnchorAd />
          </ConsentProvider>
        </Providers>
      </body>
    </html>
  );
}
