"use client";
import { useEffect, useState } from "react";

// Alertes de buts et de compositions officielles pour les équipes et sports favoris.
// Pour l'instant elles fonctionnent quand le site est ouvert (même en arrière-plan).
// Plus tard : vraies notifications « push », même site fermé (il faudra un service d'envoi).
export function alert(a) { window.dispatchEvent(new CustomEvent("si-alert", { detail: a })); }

export const alertsOn = () => { try { return localStorage.getItem("si-notif") === "1"; } catch { return false; } };

async function system(a) {
  if (!alertsOn() || !("Notification" in window) || Notification.permission !== "granted") return;
  const opts = { body: a.body, icon: "/icon-192.png", badge: "/icon-192.png", tag: a.tag, data: { url: a.url } };
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) return reg.showNotification(a.title, opts); } catch {}
  try { new Notification(a.title, opts); } catch {}
}

// Petites bulles en bas de l'écran
export default function Toasts() {
  const [list, setList] = useState([]);
  useEffect(() => {
    const h = e => {
      const a = { ...e.detail, id: Math.random() };
      setList(l => [...l.slice(-2), a]);
      system(a);
      setTimeout(() => setList(l => l.filter(x => x.id !== a.id)), 8000);
    };
    window.addEventListener("si-alert", h);
    return () => window.removeEventListener("si-alert", h);
  }, []);
  if (!list.length) return null;
  return <div className="toasts" role="status" aria-live="polite">{list.map(a => <a key={a.id} className="toast" href={a.url || "#"}><b>{a.title}</b>{a.body}</a>)}</div>;
}

// Réglage dans « Mes favoris »
export function AlertSettings() {
  const [on, setOn] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => setOn(alertsOn()), []);
  async function toggle() {
    if (on) { localStorage.setItem("si-notif", "0"); setOn(false); return; }
    if ("Notification" in window && Notification.permission !== "granted") {
      const p = await Notification.requestPermission();
      if (p !== "granted") setMsg("Notifications refusées par le navigateur : les alertes s'afficheront seulement dans la page.");
    }
    localStorage.setItem("si-notif", "1"); setOn(true);
  }
  return (
    <div className="alerts">
      <p><b>🔔 Alertes</b> : un but ou les compos officielles de tes favoris.</p>
      <button type="button" className={on ? "ghost" : "btn"} onClick={toggle}>{on ? "Désactiver les alertes" : "Activer les alertes"}</button>
      <button type="button" className="ghost" onClick={() => alert({ title: "⚽ But ! Paris SG 3 – 1 Marseille", body: "Dembélé, 71e minute (alerte de test)", url: "/#matchs", tag: "test" })}>Tester une alerte</button>
      {msg && <p className="note">{msg}</p>}
    </div>
  );
}
