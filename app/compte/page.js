import AccountClient from "./AccountClient";
export const metadata = { title: "Mon compte", robots: { index: false } };
export default function Page() {
  return (
    <main className="band">
      <div className="wrap">
        <div className="head"><h2>Mon compte</h2></div>
        <AccountClient />
      </div>
    </main>
  );
}
