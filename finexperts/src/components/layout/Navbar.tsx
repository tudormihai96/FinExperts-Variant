import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { LogIn, Menu, X, Phone, Mail, Clock, Facebook, Instagram, User, Settings, LogOut, ChevronRight } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useSiteSettings, v } from "@/lib/use-settings";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [location] = useLocation();
  const { user, isLoggedIn, isAdmin, isSuperAdmin, logout } = useAuth();
  const dashboardHref = isSuperAdmin ? "/admin" : "/broker";
  const settings = useSiteSettings();
  const fbUrl = settings.social_facebook;
  const igUrl = settings.social_instagram;
  const ttUrl = settings.social_tiktok;
  const liUrl = settings.social_linkedin;
  const phone = settings.contact_phone || "0799 715 101";
  const email = settings.contact_email || "office@finexperts.ro";
  const hours = settings.office_hours || "L-V 09:00 — 17:30";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { href: "/", label: "Acasă" },
    { href: "/banci", label: "Bănci" },
    { href: "/asigurari", label: "Asigurări" },
    { href: "/ghiduri", label: "Ghiduri" },
    { href: "/despre", label: "Despre noi" },
  ];

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  const initials = user?.name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top info bar */}
      <div className="bg-[#0B2E2E] text-white text-xs px-4 py-2">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-5">
            <a href={`tel:${phone.replace(/\s+/g, "")}`} className="flex items-center gap-1.5 text-gray-300 hover:text-white transition-colors">
              <Phone className="h-3 w-3" />
              <span>{phone}</span>
            </a>
            <a href={`mailto:${email}`} className="flex items-center gap-1.5 text-gray-300 hover:text-white transition-colors hidden sm:flex">
              <Mail className="h-3 w-3" />
              <span>{email}</span>
            </a>
            <span className="flex items-center gap-1.5 text-gray-400 hidden md:flex">
              <Clock className="h-3 w-3" />
              <span>{hours}</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            {fbUrl && (
              <a href={fbUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="text-gray-400 hover:text-[#C49A20] transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
            )}
            {igUrl && (
              <a href={igUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-gray-400 hover:text-[#C49A20] transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
            )}
            {ttUrl && (
              <a href={ttUrl} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="text-gray-400 hover:text-[#C49A20] transition-colors">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.57a8.16 8.16 0 004.77 1.52V6.65a4.85 4.85 0 01-1-.04z"/>
                </svg>
              </a>
            )}
            {liUrl && (
              <a href={liUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-gray-400 hover:text-[#C49A20] transition-colors">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main navbar */}
      <div className={`bg-white border-b border-[#E2E8F0] transition-shadow duration-300 ${scrolled ? "shadow-md" : "shadow-sm"}`}>
        <div className="max-w-7xl mx-auto px-4 h-[88px] flex items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="flex items-center no-underline shrink-0">
            <img
              src="https://customer-assets.emergentagent.com/job_kiwi-credit-calc/artifacts/79s0uoxb_logo2_corectr.png"
              alt="FinExperts"
              className="h-[140px] w-auto drop-shadow-sm"
              onError={(e) => {
                const img = e.target as HTMLImageElement;
                img.style.display = "none";
                const fb = img.nextElementSibling as HTMLElement;
                if (fb) fb.style.display = "flex";
              }}
            />
            <div style={{ display: "none" }} className="items-center gap-1">
              <span className="text-[20px] font-extrabold text-[#0B2E2E]">Fin</span>
              <span className="text-[20px] font-extrabold text-[#C49A20]">Experts</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-4 py-2.5 text-[14.5px] font-medium rounded-lg transition-all duration-200 group ${
                  isActive(link.href)
                    ? "text-[#0B2E2E] font-semibold"
                    : "text-[#64748B] hover:text-[#0B2E2E] hover:bg-[#F4F6FB]"
                }`}
              >
                {link.label}
                {/* Animated underline */}
                <span className={`absolute bottom-1 left-4 right-4 h-0.5 rounded-full bg-[#C49A20] transition-all duration-300 origin-left ${
                  isActive(link.href) ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-60"
                }`} />
              </Link>
            ))}
          </nav>

          {/* Right buttons */}
          <div className="hidden lg:flex items-center gap-3">
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 border border-[#E2E8F0] hover:border-[#C49A20]/40 hover:bg-[#F4F6FB] px-3.5 py-2 rounded-xl transition-all duration-200"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#0B2E2E] to-[#1E3A5F] flex items-center justify-center text-white text-[9px] font-bold">
                    {initials}
                  </div>
                  <span className="text-sm font-medium text-[#0B2E2E]">{user?.name?.split(" ")[0]}</span>
                  {isAdmin && <span className="text-[9px] font-bold text-[#C49A20] uppercase bg-[#C49A20]/15 px-1.5 py-0.5 rounded">Admin</span>}
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl py-1.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                    {isAdmin && (
                      <Link href={dashboardHref} onClick={() => setUserMenuOpen(false)}>
                        <div className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#0B2E2E] hover:bg-[#F4F6FB] cursor-pointer rounded-lg mx-1 transition-colors">
                          <Settings className="h-4 w-4 text-[#C49A20]" /> Dashboard
                        </div>
                      </Link>
                    )}
                    <Link href="/cont" onClick={() => setUserMenuOpen(false)}>
                      <div className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#0B2E2E] hover:bg-[#F4F6FB] cursor-pointer rounded-lg mx-1 transition-colors">
                        <User className="h-4 w-4" /> Contul meu
                      </div>
                    </Link>
                    <div className="border-t border-[#E2E8F0] my-1.5 mx-2" />
                    <button onClick={() => { logout(); setUserMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 cursor-pointer rounded-lg mx-1 transition-colors">
                      <LogOut className="h-4 w-4" /> Deconectare
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0B2E2E] border border-[#E2E8F0] hover:border-[#C49A20]/40 hover:bg-[#F4F6FB] px-4 py-2.5 rounded-xl transition-all duration-200"
              >
                <LogIn className="h-4 w-4" />
                Conectare
              </Link>
            )}
            <Link
              href="/aplica"
              className="flex items-center gap-2 text-[15px] font-bold text-white bg-[#C49A20] hover:bg-[#B08A1A] px-7 py-3 rounded-xl transition-colors shadow-sm hover:shadow-md"
            >
              Aplică acum
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="lg:hidden p-2.5 text-[#0B2E2E] rounded-xl hover:bg-[#F4F6FB] transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile menu — fancy slide-down */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E2E8F0] bg-white">
            <div className="px-4 pt-3 pb-2 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center justify-between px-4 py-3 text-[15px] font-medium rounded-xl transition-colors ${
                    isActive(link.href)
                      ? "bg-[#0B2E2E] text-white"
                      : "text-[#0B2E2E] hover:bg-[#F4F6FB]"
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                  {isActive(link.href) && <ChevronRight className="h-4 w-4 opacity-60" />}
                </Link>
              ))}
            </div>
            <div className="px-4 pb-4 pt-2 border-t border-[#F4F6FB] flex flex-col gap-2.5">
              {isLoggedIn ? (
                <>
                  {isAdmin && (
                    <Link href={dashboardHref} className="flex items-center justify-center gap-2 text-sm font-semibold text-[#C49A20] border-2 border-[#C49A20]/30 bg-[#C49A20]/5 px-4 py-3 rounded-xl" onClick={() => setMobileOpen(false)}>
                      <Settings className="h-4 w-4" /> Dashboard
                    </Link>
                  )}
                  <Link href="/cont" className="flex items-center justify-center gap-2 text-sm font-medium text-[#0B2E2E] border border-[#E2E8F0] px-4 py-3 rounded-xl bg-[#F4F6FB]" onClick={() => setMobileOpen(false)}>
                    <User className="h-4 w-4" /> Contul meu
                  </Link>
                </>
              ) : (
                <Link href="/login" className="flex items-center justify-center gap-2 text-sm font-medium text-[#0B2E2E] border border-[#E2E8F0] px-4 py-3 rounded-xl bg-[#F4F6FB]" onClick={() => setMobileOpen(false)}>
                  <LogIn className="h-4 w-4" /> Conectare
                </Link>
              )}
              <Link
                href="/aplica"
                className="flex items-center justify-center gap-2 text-[15px] font-bold text-white bg-[#C49A20] hover:bg-[#B08A1A] px-4 py-3.5 rounded-xl transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                Aplică acum <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
