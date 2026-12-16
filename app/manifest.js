// Fiche de l'appli installable (icône, couleurs, plein écran)
export default function manifest() {
  return {
    name: "Sport Instant",
    short_name: "Sport Instant",
    description: "Résultats en direct, chaînes TV par pays et pronos entre amis.",
    start_url: "/",
    display: "standalone",
    background_color: "#0d1b3d",
    theme_color: "#0d1b3d",
    lang: "fr",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
