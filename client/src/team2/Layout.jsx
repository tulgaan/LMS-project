import { Outlet } from "react-router-dom";
import SideMenu from "./SideMenu";
import { roleLabel } from "./api/team2Api";
import { useTeam2Auth } from "./components/Team2Auth";

const Layout = () => {
  const { user, role, logout } = useTeam2Auth();

  if (!user) return <Outlet />;

  return (
    <div className="min-h-[calc(100vh-140px)] w-full bg-slate-100 p-4 md:p-6">
      <div className="mx-auto flex max-w-7xl gap-5">
        <SideMenu />
        <main className="min-w-0 flex-1">
          <div className="mb-5 rounded-3xl bg-gradient-to-r from-slate-900 to-blue-900 p-6 text-white shadow-sm">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <p className="text-sm text-blue-100">F.ITM301 · Цахим сургалтын систем</p>
                <h1 className="mt-1 text-3xl font-black">Даалгаврын хэсэг</h1>
              </div>
              <div className="rounded-2xl bg-white/10 p-4 text-sm backdrop-blur">
                <div className="space-y-2">
                  <div className="font-semibold">{user.first_name || user.name || user.email || user.username}</div>
                  <div className="text-blue-100">{roleLabel(role)}</div>
                  <button onClick={logout} className="rounded-xl bg-white px-4 py-2 font-semibold text-slate-900">Гарах</button>
                </div>
              </div>
            </div>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
