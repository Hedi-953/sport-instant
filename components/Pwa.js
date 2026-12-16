"use client";
import { useEffect } from "react";

// Active le mode appli (fonctionne aussi hors connexion pour les pages déjà vues)
export default function Pwa() {
  useEffect(() => {
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
