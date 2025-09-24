import { useState } from "react";
import Sidebar from "./Sidebar";
import MobileNav from "./MobileNav";
import { User } from "@/types";

interface AppShellProps {
  children: React.ReactNode;
  currentUser: User;
}

export default function AppShell({ children, currentUser }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex flex-col min-h-screen md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 border-b border-neutral-200 bg-white sticky top-0 z-10">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center">
            <i className="ri-baseball-line text-xl"></i>
          </div>
          <span className="font-bold text-lg">Japanize Baseball</span>
        </div>
        <button 
          className="inline-flex items-center justify-center rounded-md border border-neutral-300 bg-transparent px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:ring-offset-2 disabled:opacity-50 p-2" 
          aria-label="Menu"
          onClick={() => setMobileMenuOpen(true)}
        >
          <i className="ri-menu-line text-xl"></i>
        </button>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-neutral-900 bg-opacity-50">
          <div className="bg-white w-64 h-full p-4 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <span className="font-bold text-lg">Menu</span>
              <button className="p-2" onClick={() => setMobileMenuOpen(false)}>
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <Sidebar currentUser={currentUser} isMobile={true} onCloseMobileMenu={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-neutral-200">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center space-x-2 p-6 border-b border-neutral-200">
            <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center">
              <i className="ri-baseball-line text-xl"></i>
            </div>
            <span className="font-bold text-lg">Japanize Baseball</span>
          </div>

          <Sidebar currentUser={currentUser} isMobile={false} />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 pt-0 md:pt-0">
        <div className="p-4 md:p-6 max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      {!window.location.pathname.includes('/scorekeeping') && <MobileNav />}
    </div>
  );
}
