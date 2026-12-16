import "./globals.css";
import { Poppins } from "next/font/google";
import Search from "@/components/Search";
import TabBar from "@/components/TabBar";
import Pwa from "@/components/Pwa";
import Toasts from "@/components/Alerts";

// Police hébergée par le site lui-même : plus rapide, et aucun appel à Google pour les visiteurs
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap", variable: "--poppins" });
import Link from "next/link";
import Providers from "@/components/Providers";
import CountryPicker from "@/components/CountryPicker";
import Ad, { AnchorAd } from "@/components/Ad";
import ConsentProvider, { ManageCookies } from "@/components/Consent";
import { RG } from "@/lib/config";

export const viewport = { themeColor: "#0d1b3d" };

export const metadata = {
  appleWebApp: { capable: true, title: "Sport Instant", statusBarStyle: "black-translucent" },
  title: { default: "Sport Instant", template: "%s · Sport Instant" },
  description: "Résultats sportifs en direct, chaînes TV par pays, temps forts, compositions, comparateur de cotes et pronos gratuits entre amis.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={poppins.variable}>
      <body>
        <Providers>
          <ConsentProvider>
          <div className="wrap"><Ad place="top" className="lb" title="Publicité 728 × 90" text="Bannière haut de page" /></div>
          <header>
            <div className="wrap">
              <nav>
                <Link className="logo" href="/">SPORT<span>INSTANT</span></Link>
                <Search />
                <div className="links">
                  <Link href="/#favoris">Mes favoris</Link>
                  <Link href="/#matchs">Matchs du jour</Link>
                  <Link href="/pronos">Pronos entre amis</Link>
                  <Link href="/articles">Articles</Link>
                  <Link href="/competitions">Classements</Link>
                  <Link href="/premium">Premium</Link>
                  <Link href="/compte">Mon compte</Link>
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
          <TabBar />
          <Pwa />
          <Toasts />
          </ConsentProvider>
        </Providers>
      </body>
    </html>
  );
}
