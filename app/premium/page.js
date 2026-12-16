import PremiumClient from "./PremiumClient";
export const metadata = { title: "Premium sans pub" };
export default function Page() {
  return (
    <main className="band">
      <div className="wrap">
        <div className="head"><h2>Sport Instant Premium</h2><span className="note">Zéro pub, et des avantages en plus</span></div>
        <PremiumClient />
      </div>
    </main>
  );
}
