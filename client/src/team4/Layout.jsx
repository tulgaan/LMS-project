import { Outlet } from "react-router-dom";
import SideMenu from "./SideMenu";

// Auth/school gating happens in <ProtectedRoute> (see Index.jsx); this layout
// just renders the chrome around authenticated pages.
const Layout = () => {
  return (
    <div className="fixed inset-x-0 top-16 bottom-0 flex bg-gray-50 overflow-hidden z-10">
      <SideMenu />
      <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
