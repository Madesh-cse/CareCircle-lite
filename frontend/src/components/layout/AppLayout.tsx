
import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Heart,
  LayoutDashboard,
  Users,
  Bot,
  Menu,
  X,
} from "lucide-react";

const navigation = [
  {
    name: "Today",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Family Members",
    path: "/family",
    icon: Users,
  },
  {
    name: "AI Assistant",
    path: "/assistant",
    icon: Bot,
  },
];

export default function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { pathname } = useLocation();
  const isAssistantPage = pathname === "/assistant";

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-slate-50">
      {/* Mobile Header */}
      <header className="z-30 flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <Heart className="text-emerald-600" size={24} />
          <span className="text-lg font-bold text-gray-900">
            CareCircle
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileMenuOpen}
          className="rounded-lg p-2 transition hover:bg-gray-100"
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* Application Workspace */}
      <div className="flex min-h-0 flex-1">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white p-5 transition-transform duration-200 lg:sticky lg:top-0 lg:h-full lg:shrink-0 lg:translate-x-0 ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="mb-10 hidden shrink-0 items-center gap-2 lg:flex">
            <Heart className="text-emerald-600" size={28} />
            <span className="text-xl font-bold text-gray-900">
              CareCircle
            </span>
          </div>

          <p className="mb-4 shrink-0 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-gray-600 hover:bg-gray-50"
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-auto hidden shrink-0 rounded-xl bg-emerald-50 p-4 lg:block">
            <Heart className="mb-2 text-emerald-600" size={22} />

            <p className="text-sm font-semibold text-emerald-900">
              Care together
            </p>

            <p className="mt-1 text-xs leading-5 text-emerald-700">
              Small acts of care make every day better.
            </p>
          </div>
        </aside>

        {/* Mobile Backdrop */}
        {mobileMenuOpen && (
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 z-30 bg-black/30 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Main Content */}
        <main
          className={
            isAssistantPage
              ? "min-h-0 min-w-0 flex-1 overflow-hidden p-0"
              : "min-h-0 min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8"
          }
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
