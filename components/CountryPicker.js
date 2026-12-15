"use client";
import { PAYS } from "@/lib/config";
import { useApp } from "./Providers";

export default function CountryPicker() {
  const { pays, setPays } = useApp();
  return (
    <label className="pays" htmlFor="pays">Je regarde depuis
      <select id="pays" value={pays} onChange={e => setPays(e.target.value)}>
        {Object.entries(PAYS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
    </label>
  );
}
