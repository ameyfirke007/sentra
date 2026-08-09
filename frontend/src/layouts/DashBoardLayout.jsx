import Sidebar from "../components/Sidebar";

function DashboardLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-area">
        {children}
      </main>
    </div>
  );
}

export default DashboardLayout;