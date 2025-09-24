import { Link, useLocation } from "wouter";

export default function MobileNav() {
  const [location] = useLocation();

  const isActive = (path: string) => {
    return location === path;
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 flex justify-around items-center py-2 z-10">
      <Link href="/">
        <a className={`flex flex-col items-center p-2 ${isActive("/") ? "text-primary" : "text-neutral-600"}`}>
          <i className="ri-dashboard-line text-xl"></i>
          <span className="text-xs mt-1">ホーム</span>
        </a>
      </Link>
      <Link href="/schedule">
        <a className={`flex flex-col items-center p-2 ${isActive("/schedule") ? "text-primary" : "text-neutral-600"}`}>
          <i className="ri-calendar-line text-xl"></i>
          <span className="text-xs mt-1">試合</span>
        </a>
      </Link>
      <Link href="/teams">
        <a className={`flex flex-col items-center p-2 ${isActive("/teams") ? "text-primary" : "text-neutral-600"}`}>
          <i className="ri-team-line text-xl"></i>
          <span className="text-xs mt-1">チーム</span>
        </a>
      </Link>
      <Link href="/messages">
        <a className={`flex flex-col items-center p-2 ${isActive("/messages") ? "text-primary" : "text-neutral-600"}`}>
          <i className="ri-message-2-line text-xl"></i>
          <span className="text-xs mt-1">通知</span>
        </a>
      </Link>
    </nav>
  );
}
