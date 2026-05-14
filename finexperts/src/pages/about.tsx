import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Briefcase, ShieldCheck, Award, Users, Phone, Mail, MapPin, Building2, FileText, ExternalLink } from "lucide-react";
import { BROKERS } from "@/lib/brokers";
import { useSiteSettings, v } from "@/lib/use-settings";

const team = BROKERS.map(broker => ({
  ...broker,
  bio: broker.id === "alexandra"
    ? "Coordonează FinExperts independent, fără rețeaua KIWI Finance. Background solid în Banca Transilvania și Raiffeisen Bank."
    : broker.id === "cristina"
      ? "Specializată în credite ipotecare și refinanțări. Background în BRD și Raiffeisen Bank."
      : broker.id === "erji"
        ? "Expertă în credite de nevoi personale și soluții pentru PFA. Background în Raiffeisen Bank și fosta Credite Europe Bank (actuala Nexent Bank)."
        : "Focus pe credite cu garanții imobiliare și soluții complexe pentru antreprenori. Background în Raiffeisen Bank.",
  zone: "București",
}));

const faq = [
  { q: "Este sigur să aplic prin FinExperts?", a: "Da. Datele tale sunt transmise criptat, doar către banca aleasă de tine. Nu vindem datele și nu le folosim în scopuri de marketing terț. Suntem broker autorizat, înregistrat la Autoritatea de Supraveghere Financiară (ASF)." },
  { q: "Cât durează aprobarea unui credit?", a: "Creditele de nevoi personale sunt aprobate de majoritatea băncilor în 24-48h. Creditele ipotecare necesită 3-10 zile lucrătoare, în funcție de complexitatea dosarului și de bancă." },
  { q: "Ce este DAE și de ce este important?", a: "DAE (Dobânda Anuală Efectivă) include dobânda nominală + toate comisioanele obligatorii (administrare, analiză, asigurare). Este singurul indicator corect pentru a compara două oferte de credit. O dobândă mică dar cu comisioane mari poate fi mai scumpă decât o dobândă mai mare fără comisioane." },
  { q: "Pot aplica dacă sunt PFA sau am venituri variabile?", a: "Da. Salariat, PFA, antreprenor sau pensionar — alegem împreună soluția potrivită. Anumite bănci (Patria Bank, Libra Internet Bank) au produse special concepute pentru PFA și venituri din activități independente." },
  { q: "Ce documente am nevoie pentru un credit de nevoi personale?", a: "De regulă: carte de identitate sau carte electronică de identitate, adeverință de venit sau fluturași de salariu (ultimele 3 luni), și extras de cont. Unele bănci online (Raiffeisen) pot aproba fără adeverință, doar pe baza extrasului. Îți pregătim noi lista exactă de documente pentru banca aleasă." },
  { q: "Ce documente am nevoie pentru un credit ipotecar?", a: "Pentru ipotecar sunt necesare: carte de identitate sau carte electronică de identitate, dovada veniturilor (ultimele 3-6 luni), documentele proprietății (extras CF, plan cadastral, act proprietate), evaluare ANEVAR a imobilului și asigurare obligatorie PAD. Noi coordonăm tot procesul de la zero." },
  { q: "Ce înseamnă IRCC și cum influențează rata mea ipotecară?", a: "IRCC (Indicele de Referință pentru Creditele Consumatorilor) este rata de referință calculată trimestrial de BNR pe baza tranzacțiilor interbancare. Rata ta ipotecară variabilă = IRCC + marjă fixă a băncii. În T1 2026, IRCC = 5,58%. O marjă mai mică înseamnă rată lunară mai mică." },
  { q: "Pot refinanța creditul dacă am găsit o ofertă mai bună?", a: "Da, refinanțarea este legală și uneori extrem de avantajoasă. Dacă dobânda actuală e semnificativ mai mare decât ofertele din piață, refinanțarea poate reduce rata lunară cu sute de RON. Calculăm gratuit dacă merită sau nu, ținând cont de costurile de transfer." },
  { q: "Cât costă serviciile FinExperts?", a: "Serviciile de consultanță și intermediere sunt gratuite pentru client. Suntem remunerați de bancă printr-un comision de intermediere, plătit din bugetul de marketing al băncii. Tu primești aceleași condiții sau mai bune decât dacă ai merge direct la bancă." },
  { q: "Ce se întâmplă dacă sunt respins de o bancă?", a: "Un refuz de la o bancă nu înseamnă că ești refuzat de toate. Fiecare bancă are propriile criterii de scoring. Noi cunoaștem profilurile preferate ale fiecărei bănci și te îndrumăm direct către cea cu cea mai mare probabilitate de aprobare, evitând interogările multiple în Biroul de Credit." },
];

function TeamCard({ member }: { member: typeof team[0] }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      data-testid={`team-card-${member.id}`}
      className="relative bg-white border border-[#E2E8F0] rounded-xl overflow-hidden cursor-default"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={`p-6 transition-all duration-300 ${hovered ? "opacity-0" : "opacity-100"}`}>
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-sm"
          style={{ backgroundColor: member.color }}>
          {member.avatar}
        </div>
        <h3 className="font-semibold text-[#0B2E2E] text-center mb-0.5">{member.name}</h3>
        <div className="text-xs font-medium text-[#C49A20] text-center mb-3 uppercase tracking-wider">{member.role}</div>
        <p className="text-sm text-[#64748B] text-center">{member.bio}</p>
      </div>
      <div className={`absolute inset-0 p-6 flex flex-col justify-center transition-all duration-300 ${hovered ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        style={{ backgroundColor: member.color }}>
        <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3 text-white font-bold text-sm">
          {member.avatar}
        </div>
        <h3 className="font-semibold text-white text-center mb-1 text-sm">{member.name}</h3>
        <div className="text-[10px] font-medium text-white/70 text-center mb-4 uppercase tracking-wider">{member.role}</div>
        <div className="space-y-2.5">
          <a href={`tel:${member.phone.replace(/\s/g, "")}`} className="flex items-center gap-2.5 text-white hover:text-white/80 transition-colors">
            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0"><Phone className="h-3.5 w-3.5" /></div>
            <span className="text-sm font-medium">{member.phone}</span>
          </a>
          <a href={`mailto:${member.email}`} className="flex items-center gap-2.5 text-white hover:text-white/80 transition-colors">
            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0"><Mail className="h-3.5 w-3.5" /></div>
            <span className="text-xs font-medium break-all">{member.email}</span>
          </a>
          <div className="flex items-center gap-2.5 text-white/80">
            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0"><MapPin className="h-3.5 w-3.5" /></div>
            <span className="text-sm">{member.zone}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AboutPage() {
  const s = useSiteSettings();
  const intro = v(s.about_intro, "FinExperts e fondat de profesioniști care au lucrat în băncile mari din România. Cunoaștem procedurile, decidenții și capcanele birocratice. De aceea îți obținem creditul fără stres și la cea mai bună dobândă reală.");
  const mission = v(s.about_mission, "");
  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <div className="max-w-7xl mx-auto px-4 py-10">

        {/* Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16 items-start">
          <div>
            <div className="text-xs font-semibold text-[#C49A20] uppercase tracking-wider mb-3">Despre FinExperts</div>
            <h1 className="text-3xl md:text-4xl font-bold text-[#0B2E2E] mb-2 leading-tight">Experți în credite.</h1>
            <h2 className="text-3xl md:text-4xl font-bold text-[#C49A20] mb-6 leading-tight">Oamenii pe primul loc.</h2>
            <p className="text-[#64748B] text-base leading-relaxed" data-testid="about-intro">
              {intro}
            </p>
            {mission && (
              <p className="text-[#64748B] text-base leading-relaxed mt-4" data-testid="about-mission">
                {mission}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { v: "4", l: "brokeri dedicați" },
              { v: "10", l: "bănci partenere" },
              { v: "1.000+", l: "clienți mulțumiți" },
              { v: ">90%", l: "rată aprobare" },
            ].map((s, i) => (
              <div key={i} className="bg-[#0B2E2E] text-white rounded-xl p-6">
                <div className="text-4xl font-bold mb-1">{s.v}</div>
                <div className="text-sm text-gray-300">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Ce ne diferențiază */}
        <div className="mb-16">
          <div className="text-xs font-semibold text-[#C49A20] uppercase tracking-wider mb-3">Ce ne diferențiază</div>
          <h2 className="text-2xl md:text-3xl font-bold text-[#0B2E2E] mb-8">De ce echipa FinExperts e altfel.</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              { icon: Briefcase, title: "Venim din bancă", desc: "Echipa FinExperts a lucrat direct în Raiffeisen Bank, BRD, Banca Transilvania și alte instituții de top. Cunoaștem procedurile interne, nu doar broșurile." },
              { icon: Award, title: "Brokeraj autorizat", desc: "Suntem broker autorizat înregistrat, partener oficial KIWI Finance și membri ai Asociației Române a Brokerilor de Credite (ARBC)." },
              { icon: ShieldCheck, title: "Etica înainte de comision", desc: "Nu îți recomandăm o bancă pentru că ne plătește mai mult. Te ghidăm către oferta cu cea mai mică DAE și cele mai puține comisioane ascunse." },
              { icon: Users, title: "Consiliere umană", desc: "Salariat, PFA, antreprenor sau pensionar — alegem împreună soluția care îți respectă nevoile, ritmul și realitatea financiară." },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="bg-white border border-[#E2E8F0] rounded-xl p-6">
                  <div className="w-10 h-10 rounded-lg bg-[#0B2E2E]/8 flex items-center justify-center mb-4">
                    <Icon className="h-5 w-5 text-[#0B2E2E]" />
                  </div>
                  <h3 className="font-semibold text-[#0B2E2E] mb-2">{item.title}</h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Team */}
        <div className="mb-16">
          <div className="text-xs font-semibold text-[#C49A20] uppercase tracking-wider mb-3">Echipa noastră</div>
          <h2 className="text-2xl md:text-3xl font-bold text-[#0B2E2E] mb-2">Brokeri dedicați pentru tine</h2>
          <p className="text-[#64748B] mb-8 text-sm">Treci cu mouse-ul peste un broker pentru a vedea datele de contact directe.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {team.map((member) => (
              <TeamCard key={member.id} member={member} />
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="mb-16">
          <div className="text-xs font-semibold text-[#C49A20] uppercase tracking-wider mb-3">Întrebări frecvente</div>
          <h2 className="text-2xl md:text-3xl font-bold text-[#0B2E2E] mb-8">Tot ce vrei să știi despre credite</h2>
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <Accordion type="single" collapsible>
              {faq.map((item, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="border-b border-[#E2E8F0] last:border-b-0 px-6">
                  <AccordionTrigger className="text-[#0B2E2E] font-medium py-5 hover:text-[#C49A20] hover:no-underline text-left">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-[#64748B] pb-5 leading-relaxed">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>

      </div>

      {/* ── Date companie — dark section ── */}
      <div id="date-companie" className="bg-[#0B2E2E]">
        <div className="max-w-7xl mx-auto px-4 py-14">
          <div className="text-xs font-semibold text-[#C49A20] uppercase tracking-wider mb-2">Transparență</div>
          <h2 className="text-2xl font-bold text-white mb-10">Date companie & informații legale</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

            {/* Operator */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-[#C49A20]/20 flex items-center justify-center">
                  <FileText className="h-4 w-4 text-[#C49A20]" />
                </div>
                <span className="text-xs font-bold text-[#C49A20] uppercase tracking-wider">Operator</span>
              </div>
              <p className="text-white font-semibold text-sm mb-1">Alexandra Achim PFA</p>
              <p className="text-gray-400 text-xs mb-3">CUI · 54405887</p>
              <div className="space-y-1.5 text-xs text-gray-400">
                <p>Înregistrată la Registrul Comerțului</p>
                <p>Autorizată ASF ca intermediar de credite</p>
                <p>Membră ARBC — Asociația Română a Brokerilor de Credite</p>
              </div>
            </div>

            {/* Sediu înregistrat */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <Building2 className="h-4 w-4 text-gray-300" />
                </div>
                <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">Sediu înregistrat</span>
              </div>
              <p className="text-white text-sm font-medium leading-relaxed">
                Str. Stejarului, nr. 117A<br />
                Camera 1, parter, ap. 3<br />
                Sat Dobroesti, Com. Dobroesti<br />
                Jud. Ilfov
              </p>
            </div>

            {/* Birou consultanță */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-[#C49A20]/20 flex items-center justify-center">
                  <MapPin className="h-4 w-4 text-[#C49A20]" />
                </div>
                <span className="text-xs font-bold text-[#C49A20] uppercase tracking-wider">Birou consultanță</span>
              </div>
              <p className="text-white text-sm font-medium leading-relaxed mb-3">
                Str. Ion Câmpineanu nr. 26, bl. 8, sc. 2, et. 1,<br />
                Sector 1, București<br />
                <span className="text-gray-400 text-xs">(sediu KIWI Finance)</span>
              </p>
              <div className="space-y-1.5">
                <a href="tel:0799715101" className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors">
                  <Phone className="h-3 w-3 text-[#C49A20]" /> 0799 715 101
                </a>
                <a href="mailto:office@finexperts.ro" className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors">
                  <Mail className="h-3 w-3 text-[#C49A20]" /> office@finexperts.ro
                </a>
              </div>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}
