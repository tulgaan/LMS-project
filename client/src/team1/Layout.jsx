import { Outlet } from "react-router-dom";
import SideMenu from "./SideMenu";
import Header from "./Header";

const Layout = () => {
  return (
    <div className="min-h-screen bg-[#f3f3f3]">
      <div className="flex">
        <SideMenu />

        <div className="flex-1">
          <Header />
          <div className="p-6">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Layout;