import { Link, useLocation } from "wouter";
import { User } from "@/types";
import { useLanguage } from "@/contexts/LanguageContext";

interface SidebarProps {
  currentUser: User;
  isMobile: boolean;
  onCloseMobileMenu?: () => void;
}

export default function Sidebar({ currentUser, isMobile, onCloseMobileMenu }: SidebarProps) {
  const [location] = useLocation();
  const { t } = useLanguage();

  const isActive = (path: string) => {
    return location === path;
  };

  const handleNavClick = () => {
    if (isMobile && onCloseMobileMenu) {
      onCloseMobileMenu();
    }
  };

  return (
    <>
      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-2">
          <li>
            <Link href="/" onClick={handleNavClick}>
              <div className={`flex items-center space-x-2 p-2 rounded-md ${isActive("/") ? "bg-neutral-100 text-primary font-medium" : "hover:bg-neutral-100"}`}>
                <i className="ri-dashboard-line"></i>
                <span>{t('nav.dashboard')}</span>
              </div>
            </Link>
          </li>
          <li>
            <Link href="/schedule" onClick={handleNavClick}>
              <div className={`flex items-center space-x-2 p-2 rounded-md ${isActive("/schedule") ? "bg-neutral-100 text-primary font-medium" : "hover:bg-neutral-100"}`}>
                <i className="ri-calendar-line"></i>
                <span>{t('nav.schedule')}</span>
              </div>
            </Link>
          </li>
          <li>
            <Link href="/teams" onClick={handleNavClick}>
              <div className={`flex items-center space-x-2 p-2 rounded-md ${isActive("/teams") ? "bg-neutral-100 text-primary font-medium" : "hover:bg-neutral-100"}`}>
                <i className="ri-team-line"></i>
                <span>{t('nav.teams')}</span>
              </div>
            </Link>
          </li>
          <li>
            <Link href="/players" onClick={handleNavClick}>
              <div className={`flex items-center space-x-2 p-2 rounded-md ${isActive("/players") ? "bg-neutral-100 text-primary font-medium" : "hover:bg-neutral-100"}`}>
                <i className="ri-user-line"></i>
                <span>{t('nav.players')}</span>
              </div>
            </Link>
          </li>
          <li>
            <Link href="/statistics" onClick={handleNavClick}>
              <div className={`flex items-center space-x-2 p-2 rounded-md ${isActive("/statistics") ? "bg-neutral-100 text-primary font-medium" : "hover:bg-neutral-100"}`}>
                <i className="ri-bar-chart-line"></i>
                <span>{t('nav.statistics')}</span>
              </div>
            </Link>
          </li>
          <li>
            <Link href="/messages" onClick={handleNavClick}>
              <div className={`flex items-center space-x-2 p-2 rounded-md ${isActive("/messages") ? "bg-neutral-100 text-primary font-medium" : "hover:bg-neutral-100"}`}>
                <i className="ri-message-2-line"></i>
                <span>{t('nav.messages')}</span>
              </div>
            </Link>
          </li>
          <li>
            <Link href="/scorekeeping" onClick={handleNavClick}>
              <div className={`flex items-center space-x-2 p-2 rounded-md ${isActive("/scorekeeping") ? "bg-neutral-100 text-primary font-medium" : "hover:bg-neutral-100"}`}>
                <i className="ri-record-circle-line"></i>
                <span>{t('nav.scorekeeping')}</span>
              </div>
            </Link>
          </li>
        </ul>
      </nav>

      {/* User Profile */}
      <div className="border-t border-neutral-200 p-4">
        <div className="flex items-center space-x-3">
          {currentUser.avatar ? (
            <img src={currentUser.avatar} alt="Profile Image" className="w-10 h-10 rounded-full" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-neutral-300 flex items-center justify-center">
              <i className="ri-user-line text-neutral-600"></i>
            </div>
          )}
          <div>
            <p className="font-medium">{currentUser.name}</p>
            <p className="text-sm text-neutral-500">
              {currentUser.role === "coach" && "Coach"}
              {currentUser.role === "player" && "Player"}
              {currentUser.role === "parent" && "Parent"}
              {currentUser.role === "fan" && "Fan"}
              {currentUser.role === "admin" && "Admin"}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
