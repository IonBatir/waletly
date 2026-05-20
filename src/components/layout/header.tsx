"use client";

import { useAuth } from "@/lib/auth-context";

interface HeaderProps {
  title?: string;
}

export function Header({ title = "Overview" }: HeaderProps) {
  const { user } = useAuth();

  const userEmail = user?.email || "user@example.com";
  const userPhoto = user?.photoURL || "https://lh3.googleusercontent.com/aida-public/AB6AXuDSJfZIlHYfvM_z0ofpVHRZYwmtyVfXaEHdwY1uDXeS0kG96YOv32e2wBSJ1O8O-bl63FDYuupoeuhK-EkN46o82k3W3klSzfezxX4WRQmh1R0B-16hAhRvPCheG99l6y45gYedoSSCd0ftCGdSAdT4Ih2dg8-OLjEuIGddS4gzP_mOrBx53GWE6ziy-YAFYOKCqdl_DUWOUxrypffw8YgA9EqYMUs8wvlHI7PPiLpPuCdZygQM-7kr0K-f7L2-OBdYoDWzrOeL5YU";

  return (
    <header className="fixed left-64 right-0 top-0 h-16 bg-surface-container-lowest border-b border-outline-variant flex justify-between items-center px-6 z-10">
      <div>
        <span className="text-[14px] font-bold text-on-surface uppercase tracking-wider select-none">
          {title}
        </span>
      </div>
      <div className="flex items-center space-x-3">
        <span className="text-[14px] font-medium text-on-surface-variant/80">
          {userEmail}
        </span>
        <div className="h-8 w-8 rounded-full bg-secondary-container flex items-center justify-center overflow-hidden border border-outline-variant select-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt="User avatar"
            className="h-full w-full object-cover"
            src={userPhoto}
          />
        </div>
      </div>
    </header>
  );
}
