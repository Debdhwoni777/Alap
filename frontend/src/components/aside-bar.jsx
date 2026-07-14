import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { isUserOnline } from "@/lib/helper";
import { PROTECTED_ROUTES } from "@/routes/routes";
import { useTheme } from "./theme-provider";
import { useLocation, useNavigate } from "react-router-dom";

import Logo from "./logo";
import AvatarWithBadge from "./avatar-with-badge";

import { Button } from "./ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

import { Moon, Sun, LogOut, Menu, X, ChevronLeft } from "lucide-react";

const AsideBar = () => {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  const isOnline = isUserOnline(user?._id);
  const isChatRoute = location.pathname.includes("/chat/");

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Handle scroll detection for header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Click outside to close menu
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    closeMobileMenu();
    logout();
  };

  return (
    <>
      {/* Desktop Floating Sidebar */}
      <aside
        className="
        fixed
        left-4
        top-4
        bottom-4
        z-[9999]
        hidden
        md:block
        w-[54px]
        rounded-[26px]
        border
        border-white/10
        bg-background/60
        dark:bg-background/50
        backdrop-blur-3xl
        shadow-[0_20px_60px_rgba(0,0,0,.18)]
        dark:shadow-[0_20px_80px_rgba(0,0,0,.55)]
        overflow-hidden
        "
      >
        {/* Top Highlight */}
        <div
          className="
          absolute
          inset-x-0
          top-0
          h-20
          bg-gradient-to-b
          from-white/10
          to-transparent
          pointer-events-none
          "
        />

        {/* Orange Ambient Glow */}
        <div
          className="
          absolute
          -top-14
          left-1/2
          h-40
          w-40
          -translate-x-1/2
          rounded-full
          bg-orange-500/15
          blur-3xl
          pointer-events-none
          "
        />

        {/* Content */}
        <div className="relative flex h-full flex-col items-center py-4">
          {/* Logo */}
          <Logo url={PROTECTED_ROUTES.CHAT} showText={false} imgClass="size-8" />

          {/* Bottom Section */}
          <div className="mt-auto flex flex-col items-center gap-3">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className="
              group
              relative
              h-10
              w-10
              rounded-2xl
              border
              border-transparent
              bg-white/5
              transition-all
              duration-200
              hover:bg-white/10
              dark:hover:bg-white/10
              hover:border-white/10
              active:scale-95
              "
            >
              <span
                className="
                pointer-events-none
                absolute
                inset-0
                rounded-2xl
                bg-gradient-to-b
                from-white/10
                to-transparent
                opacity-0
                group-hover:opacity-100
                transition-opacity
                duration-200
                "
              />
              <Sun
                className="
                h-4
                w-4
                rotate-0
                scale-100
                text-yellow-500
                transition-all
                dark:-rotate-90
                dark:scale-0
                "
              />
              <Moon
                className="
                absolute
                h-4
                w-4
                rotate-90
                scale-0
                text-blue-400
                transition-all
                dark:rotate-0
                dark:scale-100
                "
              />
            </Button>

            {/* Avatar */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="
                  group
                  relative
                  flex
                  items-center
                  justify-center
                  rounded-2xl
                  p-1
                  border
                  border-transparent
                  bg-white/5
                  transition-all
                  duration-200
                  hover:bg-white/10
                  hover:border-white/10
                  active:scale-95
                  "
                >
                  <span
                    className="
                    absolute
                    inset-0
                    rounded-2xl
                    bg-gradient-to-b
                    from-white/10
                    to-transparent
                    opacity-0
                    group-hover:opacity-100
                    transition-opacity
                    duration-200
                    "
                  />
                  <AvatarWithBadge
                    name={user?.name || "Unknown"}
                    src={user?.avatar || ""}
                    isOnline={isOnline}
                    size="w-9 h-9"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="right"
                align="end"
                sideOffset={14}
                className="
                w-60
                rounded-3xl
                border
                border-white/10
                bg-background/70
                backdrop-blur-3xl
                shadow-[0_20px_60px_rgba(0,0,0,.20)]
                dark:shadow-[0_20px_70px_rgba(0,0,0,.55)]
                "
              >
                <DropdownMenuLabel className="p-4">
                  <div className="flex items-center gap-3">
                    <AvatarWithBadge
                      name={user?.name || "Unknown"}
                      src={user?.avatar || ""}
                      isOnline={isOnline}
                      size="w-11 h-11"
                    />
                    <div className="min-w-0">
                      <h4 className="truncate font-semibold text-sm">
                        {user?.name}
                      </h4>
                      <p className="truncate text-xs text-muted-foreground">
                        {user?.email}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs text-green-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                        {isOnline ? "Online" : "Offline"}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={logout}
                  className="
                  cursor-pointer
                  rounded-xl
                  mx-2
                  mb-2
                  transition-colors
                  duration-200
                  hover:bg-red-500/10
                  focus:bg-red-500/10
                  "
                >
                  <LogOut className="mr-2 h-4 w-4 text-red-500" />
                  <span className="text-red-500">Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>

      {/* Mobile Chat Header - Only visible on mobile when in chat */}
      {isChatRoute && (
        <div
          className={`
          fixed
          left-0
          right-0
          top-0
          z-[9998]
          border-b
          border-white/10
          bg-background/80
          backdrop-blur-3xl
          md:hidden
          transition-all
          duration-300
          ${isScrolled ? "shadow-lg" : ""}
          `}
        >
          <div className="flex items-center gap-3 px-4 py-3">
            <button
              onClick={() => navigate(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-white/10 transition-all active:scale-95"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-3">
              <AvatarWithBadge
                name={user?.name || "Unknown"}
                src={user?.avatar || ""}
                isOnline={isOnline}
                size="w-8 h-8"
              />
              <div>
                <h4 className="font-semibold text-sm">{user?.name}</h4>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                  Online
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Menu Button - Only on non-chat routes */}
      {!isChatRoute && (
        <button
          onClick={toggleMobileMenu}
          className={`
          fixed
          left-4
          top-4
          z-[9999]
          md:hidden
          flex
          items-center
          justify-center
          h-12
          w-12
          rounded-2xl
          border
          border-white/10
          bg-background/60
          backdrop-blur-3xl
          shadow-[0_20px_60px_rgba(0,0,0,.18)]
          dark:shadow-[0_20px_80px_rgba(0,0,0,.55)]
          transition-all
          duration-200
          hover:bg-white/10
          active:scale-95
          ${isMobileMenuOpen ? "hidden" : ""}
          `}
        >
          <Menu className="h-5 w-5" />
        </button>
      )}

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-[9998] bg-black/50 backdrop-blur-sm md:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* Mobile Menu Drawer */}
      <div
        ref={menuRef}
        className={`
        fixed
        left-0
        top-0
        bottom-0
        z-[9999]
        md:hidden
        w-[280px]
        border-r
        border-white/10
        bg-background/95
        backdrop-blur-3xl
        shadow-[0_20px_60px_rgba(0,0,0,.25)]
        transition-transform
        duration-300
        ease-in-out
        ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex h-full flex-col p-4">
          {/* Header with Logo and Close */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <Logo url={PROTECTED_ROUTES.CHAT} showText={true} imgClass="size-8" />
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-xl hover:bg-white/10"
              onClick={closeMobileMenu}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* User Info */}
          <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white/5 p-4">
            <AvatarWithBadge
              name={user?.name || "Unknown"}
              src={user?.avatar || ""}
              isOnline={isOnline}
              size="w-12 h-12"
            />
            <div className="min-w-0 flex-1">
              <h4 className="truncate font-semibold">{user?.name}</h4>
              <p className="truncate text-sm text-muted-foreground">
                {user?.email}
              </p>
              <span className="inline-flex items-center gap-1 text-xs text-green-500">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                {isOnline ? "Online" : "Offline"}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-auto space-y-3 pb-4">
            {/* Theme Toggle */}
            <Button
              variant="outline"
              className="w-full justify-start gap-3 rounded-xl border-white/10 bg-white/5 hover:bg-white/10"
              onClick={() => {
                setTheme(theme === "light" ? "dark" : "light");
              }}
            >
              {theme === "light" ? (
                <>
                  <Moon className="h-4 w-4" />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="h-4 w-4" />
                  <span>Light Mode</span>
                </>
              )}
            </Button>

            {/* Logout */}
            <Button
              variant="outline"
              className="w-full justify-start gap-3 rounded-xl border-red-500/20 text-red-500 hover:bg-red-500/10 hover:text-red-600"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>

            {/* Close Button */}
            <Button
              variant="ghost"
              className="w-full justify-center gap-2 rounded-xl text-muted-foreground hover:bg-white/5"
              onClick={closeMobileMenu}
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AsideBar;  