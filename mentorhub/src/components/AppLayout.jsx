import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { OfflineBanner } from "./OfflineBanner";

export function AppLayout() {
  return (
    <div className="app-shell">
      <OfflineBanner />
      <Navbar />
      <main className="main-container">
        <Outlet />
      </main>
    </div>
  );
}