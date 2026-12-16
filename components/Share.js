"use client";
import { useState } from "react";

// Partage sur les réseaux : lien, WhatsApp, X, Facebook, et image à télécharger pour Instagram
export default function Share({ path, text, image }) {
  const [msg, setMsg] = useState("");
  const url = () => `${window.location.origin}${path}`;
  const open = (u) => window.open(u, "_blank", "noopener");
  async function native() {
    if (navigator.share) { try { await navigator.share({ title: "Sport Instant", text, url: url() }); } catch {} return; }
    try { await navigator.clipboard.writeText(`${text} ${url()}`); setMsg("Lien copié !"); } catch { setMsg(url()); }
  }
  return (
    <div className="share">
      <button type="button" className="btn" onClick={native}>Partager</button>
      <button type="button" className="sh wa" onClick={() => open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url()}`)}`)}>WhatsApp</button>
      <button type="button" className="sh x" onClick={() => open(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url())}`)}>X</button>
      <button type="button" className="sh fb" onClick={() => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url())}`)}>Facebook</button>
      {image && <a className="sh ig" href={image} download="sport-instant.png">Image pour Insta</a>}
      <span className="note" role="status">{msg}</span>
    </div>
  );
}
