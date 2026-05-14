import { Link } from "wouter";
import { Phone, Mail, MapPin, Facebook, Instagram, Linkedin } from "lucide-react";
import { useSiteSettings, v } from "@/lib/use-settings";

export default function Footer() {
  const s = useSiteSettings();

  const phone = v(s.contact_phone, "0799 715 101");
  const email = v(s.contact_email, "office@finexperts.ro");
  const address = v(s.contact_address, "Str. Ion Câmpineanu nr. 26, bl. 8, sc. 2, et. 1, Sector 1, București, România");
  const note = v(s.footer_note, "Broker de credite autorizat, partener oficial KIWI Finance. Comparăm și negociem în locul tău — 100% gratuit.");
  const copyright = v(s.footer_copyright, `© ${new Date().getFullYear()} FinExperts · Toate drepturile rezervate.`);
  const anpcLink = v(s.footer_anpc_link, "https://anpc.ro/ce-este-sal/");

  const social: { url: string; label: string; Icon: any }[] = [];
  if (s.social_facebook) social.push({ url: s.social_facebook, label: "Facebook", Icon: Facebook });
  if (s.social_instagram) social.push({ url: s.social_instagram, label: "Instagram", Icon: Instagram });
  if (s.social_linkedin) social.push({ url: s.social_linkedin, label: "LinkedIn", Icon: Linkedin });

  return (
    <footer className="bg-[#0B2E2E] text-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 md:grid-cols-[1.6fr_1fr_1fr] gap-10 lg:gap-16 items-start">
          {/* Col 1: Brand + contact + ANPC */}
          <div>
            <img
              src="https://customer-assets.emergentagent.com/job_kiwi-credit-calc/artifacts/79s0uoxb_logo2_corectr.png"
              alt="FinExperts"
              className="h-[80px] w-auto mb-3"
              style={{ filter: "brightness(0) saturate(100%) invert(42%) sepia(8%) saturate(700%) hue-rotate(173deg) brightness(112%) contrast(90%)" }}
            />
            <p className="text-sm text-gray-400 leading-relaxed mb-5 max-w-xs" data-testid="footer-note">{note}</p>

            <div className="flex flex-col gap-2.5 mb-6">
              <a href={`tel:${phone.replace(/\s+/g, "")}`} className="flex items-center gap-2.5 text-sm text-gray-400 hover:text-white transition-colors group" data-testid="footer-phone">
                <Phone className="h-3.5 w-3.5 text-[#C49A20] shrink-0 group-hover:scale-110 transition-transform" />
                {phone}
              </a>
              <a href={`mailto:${email}`} className="flex items-center gap-2.5 text-sm text-gray-400 hover:text-white transition-colors group" data-testid="footer-email">
                <Mail className="h-3.5 w-3.5 text-[#C49A20] shrink-0 group-hover:scale-110 transition-transform" />
                {email}
              </a>
              <span className="flex items-start gap-2.5 text-sm text-gray-500" data-testid="footer-address">
                <MapPin className="h-3.5 w-3.5 text-[#C49A20] shrink-0 mt-0.5" />
                <span style={{ whiteSpace: "pre-line" }}>{address}</span>
              </span>
            </div>

            {social.length > 0 && (
              <div className="flex items-center gap-3 mb-5">
                {social.map(({ url, label, Icon }) => (
                  <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label}
                     className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-[#C49A20] hover:border-[#C49A20]/40 transition-colors">
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}

            <a href={anpcLink} target="_blank" rel="noopener noreferrer"
               className="inline-block hover:opacity-75 transition-opacity"
               title="ANPC — Soluționarea Alternativă a Litigiilor">
              <img src="/logos/anpc-sal-btn.png" alt="ANPC SAL" className="h-10 w-auto object-contain" />
            </a>
          </div>

          {/* Col 2: Produse */}
          <div className="pt-1">
            <h4 className="text-xs font-bold text-[#C49A20] uppercase tracking-widest mb-5">Produse</h4>
            <ul className="space-y-3">
              {[
                { href: "/banci", label: "Comparator bănci" },
                { href: "/asigurari", label: "Asigurări" },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-gray-400 hover:text-white transition-colors hover:translate-x-0.5 inline-block">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Companie */}
          <div className="pt-1">
            <h4 className="text-xs font-bold text-[#C49A20] uppercase tracking-widest mb-5">Companie</h4>
            <ul className="space-y-3">
              {[
                { href: "/despre", label: "Despre noi" },
                { href: "/ghiduri", label: "Ghiduri credite" },
                { href: "/aplica", label: "Aplică credit" },
                { href: "/termeni", label: "Termeni și Condiții" },
                { href: "/confidentialitate", label: "Politica de date" },
                { href: "/cookies", label: "Politica de Cookies" },
                { href: "/despre#date-companie", label: "Date companie" },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-gray-400 hover:text-white transition-colors hover:translate-x-0.5 inline-block">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="border-t border-white/8" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-gray-600">
          <span data-testid="footer-copyright">{copyright}</span>
          <div className="flex items-center gap-4">
            <Link href="/termeni" className="hover:text-gray-400 transition-colors">Termeni</Link>
            <Link href="/confidentialitate" className="hover:text-gray-400 transition-colors">Confidențialitate</Link>
            <Link href="/cookies" className="hover:text-gray-400 transition-colors">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
