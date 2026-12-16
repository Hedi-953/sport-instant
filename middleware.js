import { NextResponse } from "next/server";

// Mode privé : tant que SITE_PUBLIC n'est pas égal à "true", tout le site est protégé par le mot de passe
// SITE_PASSWORD (n'importe quel identifiant). Sans mot de passe défini, le site reste fermé.
// Le jour de l'ouverture : dans Vercel, ajoute SITE_PUBLIC = true, puis « Redeploy ».
export function middleware(req) {
  if (process.env.SITE_PUBLIC === "true") return NextResponse.next();

  const pass = process.env.SITE_PASSWORD;
  const auth = req.headers.get("authorization") || "";
  if (pass && auth.startsWith("Basic ")) {
    try {
      const bin = atob(auth.slice(6).trim());
      const raw = new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
      const given = raw.slice(raw.indexOf(":") + 1);
      if (given.trim() === pass.trim()) {
        const res = NextResponse.next();
        res.headers.set("X-Robots-Tag", "noindex, nofollow");
        return res;
      }
    } catch {}
  }
  const msg = pass
    ? "Sport Instant est en préparation. Mot de passe requis."
    : "Sport Instant est en préparation. Ajoute SITE_PASSWORD dans Vercel pour y accéder.";
  return new NextResponse(msg, {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Sport Instant (prive)", charset="UTF-8"',
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export const config = { matcher: "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|icon-192.png|icon-512.png|apple-icon.png).*)" };
