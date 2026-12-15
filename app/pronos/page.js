import PronosClient from "./PronosClient";
export const metadata = { title: "Pronos entre amis" };
export default function Page() {
  return (
    <main className="band">
      <div className="wrap">
        <div className="head"><h2>Pronos entre amis</h2><span className="note">Points fictifs, aucun argent en jeu</span></div>
        <PronosClient />
      </div>
    </main>
  );
}
