import { FormEvent, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { cn } from "./utils/cn";

type PageKey = "home" | "about" | "services" | "contact";
type ContactState = "idle" | "sending" | "success" | "error";

const NAV_ITEMS: Array<{ key: PageKey; label: string; href: string }> = [
  { key: "home", label: "Home", href: "/" },
  { key: "about", label: "About", href: "/about" },
  { key: "services", label: "Services", href: "/services" },
  { key: "contact", label: "Contact", href: "/contact" },
];

const images = {
  hero: "/images/sec-hero-stage.jpg",
  video: "/images/hero-video.mp4",
  interview: "/images/sec-interview.jpg",
  networking: "/images/sec-networking.jpg",
  gala: "/images/sec-gala.jpg",
  backstage: "/images/sec-backstage.jpg",
  audience: "/images/sec-audience.jpg",
  venue: "/images/sec-venue.jpg",
  portrait: "/images/sec-editorial-portrait.jpg",
};

const logoColors = {
  primary: "#89BF89",
  light: "#BBD6BB",
  pale: "#DCECDC",
  white: "#FFFFFF",
  gray: "#EFEFEF",
  black: "#000000",
};

const pageVariants: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.25, ease: [0.65, 0, 0.35, 1] } },
};

const servicesList: Array<{
  number: string;
  title: string;
  homeCopy: string;
  servicesCopy: string;
  image: string;
  bg: string;
}> = [
  {
    number: "01",
    title: "Industry Coverage",
    homeCopy: "Meetings, conferences and events.",
    servicesCopy: "Meetings, conferences and events.",
    image: images.hero,
    bg: logoColors.primary,
  },
  {
    number: "02",
    title: "Reports & Insights",
    homeCopy: "Industry reports and event research.",
    servicesCopy: "Industry reports and event research.",
    image: images.audience,
    bg: logoColors.primary,
  },
  {
    number: "03",
    title: "Media & Webcasts",
    homeCopy: "Audio, video and online broadcasts.",
    servicesCopy: "Audio, video and online broadcasts.",
    image: images.backstage,
    bg: logoColors.primary,
  },
  {
    number: "04",
    title: "Education & Discussions",
    homeCopy: "Expert knowledge and industry practices.",
    servicesCopy: "Expert knowledge and industry practices.",
    image: images.networking,
    bg: logoColors.primary,
  },
  {
    number: "05",
    title: "Advertising & Sponsorship",
    homeCopy: "Opportunities for brands and businesses.",
    servicesCopy: "Opportunities for brands and businesses.",
    image: images.gala,
    bg: logoColors.primary,
  },
  {
    number: "06",
    title: "Executive Corner",
    homeCopy: "Discussions with leading industry experts.",
    servicesCopy:
      "Join us for a lively and timely discussion with a leading expert in the industry into the business practices of today's professionals.",
    image: images.interview,
    bg: logoColors.primary,
  },
];

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-4 w-5 flex-shrink-0", className)}
      viewBox="0 0 29 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M2.25 9.51C1.49 9.51 0.87 10.13 0.87 10.9C0.87 11.66 1.49 12.28 2.25 12.28V9.51ZM27.63 11.87C28.17 11.33 28.17 10.46 27.63 9.92L18.84 1.12C18.3 0.58 17.42 0.58 16.88 1.12C16.34 1.66 16.34 2.54 16.88 3.08L24.7 10.9L16.88 18.72C16.34 19.26 16.34 20.13 16.88 20.67C17.42 21.21 18.3 21.21 18.84 20.67L27.63 11.87ZM2.25 10.9V12.28H26.66V10.9V9.51H2.25V10.9Z"
        fill="currentColor"
      />
    </svg>
  );
}

function getCurrentPage(): PageKey {
  if (typeof window === "undefined") {
    return "home";
  }

  const hashSlug = window.location.hash.replace(/^#\/?/, "");
  if (hashSlug && NAV_ITEMS.some((item) => item.key === hashSlug)) {
    return hashSlug as PageKey;
  }

  const pathSlug = window.location.pathname.replace(/^\/+|\/+$/g, "") || "home";
  return NAV_ITEMS.some((item) => item.key === pathSlug) ? (pathSlug as PageKey) : "home";
}

function useAppRoute() {
  const [page, setPage] = useState<PageKey>(getCurrentPage);

  useEffect(() => {
    const syncPage = () => setPage(getCurrentPage());
    const onDocumentClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("/") || href.startsWith("//")) return;

      event.preventDefault();
      if (window.location.pathname !== href || window.location.hash) {
        window.history.pushState({}, "", href);
      }
      syncPage();
    };

    window.addEventListener("popstate", syncPage);
    window.addEventListener("hashchange", syncPage);
    document.addEventListener("click", onDocumentClick);
    syncPage();
    return () => {
      window.removeEventListener("popstate", syncPage);
      window.removeEventListener("hashchange", syncPage);
      document.removeEventListener("click", onDocumentClick);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [page]);

  return page;
}

function useLenisSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      easing: (time: number) => Math.min(1, 1.001 - 2 ** (-10 * time)),
      smoothWheel: true,
      wheelMultiplier: 0.85,
    });

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };

    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);
}

function useGsapScroll(page: PageKey, scopeRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
        gsap.fromTo(
          element,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: element,
              start: "top 88%",
            },
          },
        );
      });
    }, scopeRef);

    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 250);

    return () => {
      window.clearTimeout(refresh);
      context.revert();
    };
  }, [page, scopeRef]);
}

export default function App() {
  const page = useAppRoute();
  const appRef = useRef<HTMLDivElement | null>(null);

  useLenisSmoothScroll();
  useGsapScroll(page, appRef);

  return (
    <div ref={appRef} className="min-h-screen min-w-0 overflow-x-hidden bg-white text-black antialiased">
      <SiteNav page={page} />
      <AnimatePresence mode="wait">
        <motion.main
          key={page}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="overflow-x-hidden"
        >
          {renderPage(page)}
        </motion.main>
      </AnimatePresence>
      <SiteFooter page={page} />
    </div>
  );
}

function renderPage(page: PageKey) {
  switch (page) {
    case "about":
      return <AboutPage />;
    case "services":
      return <ServicesPage />;
    case "contact":
      return <ContactPage />;
    case "home":
    default:
      return <HomePage />;
  }
}

function SiteNav({ page }: { page: PageKey }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className="fixed left-0 right-0 top-0 z-50 border-b border-black/10 bg-white/95 backdrop-blur-md"
      data-lenis-prevent
    >
      <nav className="mx-auto flex h-20 w-full max-w-[1800px] items-center justify-between px-6 lg:h-24 lg:px-16">
        <a href="/" className="flex flex-shrink-0 items-center" aria-label="Special Events Channel Home">
          <img
            src="/images/logo.png"
            alt="Special Events Channel"
            className="h-14 w-auto object-contain sm:h-16"
          />
        </a>

        <div className="hidden items-center gap-8 lg:flex">
          {NAV_ITEMS.slice(0, 3).map((item) => (
            <a
              key={item.key}
              href={item.href}
              data-active={page === item.key}
              className="mm-nav-link text-[15px] font-bold tracking-[-0.02em] text-black hover:text-[#89BF89]"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden lg:flex lg:items-center">
          <a href="/contact" className="mm-btn-dark">
            <span>{NAV_ITEMS[3].label}</span>
            <ArrowIcon />
          </a>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-black/15 bg-white text-black transition hover:border-black lg:hidden"
        >
          <span className="flex flex-col gap-1.5">
            <span className="block h-0.5 w-5 bg-black" />
            <span className="block h-0.5 w-5 bg-black" />
          </span>
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-black/10 bg-white px-6 py-5 lg:hidden">
          <div className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.key}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2.5 text-base font-bold tracking-[-0.02em] transition",
                  page === item.key ? "bg-[#DCECDC] text-black" : "text-black hover:bg-[#EFEFEF]",
                )}
              >
                <span>{item.label}</span>
                <ArrowIcon className="h-3.5 w-4" />
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

function HomePage() {
  return (
    <>
      <HeroSection />
      <WhatWeDoSection detailed={false} />
      <OurGoalSection />
      <ConnectSection />
    </>
  );
}

function HeroSection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;

    const playPromise = element.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        element.muted = true;
        element.play().catch(() => {
          // video autoplay blocked
        });
      });
    }
  }, []);

  return (
    <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-black pt-[74px]">
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        poster={encodeURI(images.hero)}
      >
        <source src={encodeURI(images.video)} type="video/mp4" />
      </video>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/30" />

      <div className="mx-auto w-full max-w-[1800px] px-6 pb-16 pt-24 lg:px-16 lg:pb-24">
        <div className="max-w-5xl">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-sm font-bold uppercase tracking-[0.22em] text-[#89BF89]"
          >
            Welcome to the
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 text-[clamp(3rem,7.2vw,5.75rem)] font-bold leading-[0.98] tracking-[-0.05em] text-white"
          >
            Special Events Channel
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16, duration: 0.75 }}
            className="mt-6 max-w-2xl text-lg leading-[1.45] text-white/85 sm:text-xl"
          >
            everyday is a special event
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24, duration: 0.75 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <a
              href="/services"
              className="inline-flex items-center justify-between gap-5 rounded-full border-2 border-[#89BF89] bg-[#89BF89] px-6 py-3 text-[15px] font-bold text-black transition hover:border-white hover:bg-white hover:text-black"
            >
              <span>What We Do</span>
              <ArrowIcon />
            </a>
            <a href="/about" className="mm-btn-light">
              <span>About</span>
              <ArrowIcon />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function WhatWeDoSection({ detailed }: { detailed: boolean }) {
  return (
    <section id="what-we-do" className="overflow-visible bg-white px-6 py-24 lg:px-16 lg:py-32">
      <div className="mx-auto w-full max-w-[1800px]">
        {!detailed && (
          <div data-reveal className="mb-16 grid gap-8 border-b border-black/15 pb-12 lg:mb-24 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <h2 className="text-4xl font-bold leading-[1.02] tracking-[-0.04em] text-black sm:text-5xl lg:text-6xl">
                What We Do
              </h2>
            </div>
            <p className="text-base leading-[1.5] text-black/75 sm:text-lg">
              Focused media, reporting, and resources for the meetings and special events industry.
            </p>
          </div>
        )}

        <div className={cn("flex flex-col", detailed ? "gap-20 lg:gap-32" : "gap-14 lg:gap-20")}>
          {servicesList.map((service) => (
            <article
              key={service.number}
              data-reveal
              className={cn(
                "group relative rounded-[12px] p-6 text-black sm:p-10",
                detailed ? "lg:min-h-[520px] lg:p-[60px]" : "lg:min-h-[380px] lg:p-11",
              )}
              style={{
                backgroundColor: service.bg,
                border: `10px solid ${service.bg}`,
              }}
            >
              <div
                className={cn(
                  "grid items-center gap-8 lg:grid-cols-[1fr_1.05fr]",
                  detailed ? "lg:min-h-[400px]" : "lg:min-h-[300px]",
                )}
              >
                <div className="relative z-10 flex flex-col items-start justify-end lg:self-end">
                  {detailed && (
                    <span className="mb-4 inline-block text-sm font-bold uppercase tracking-[0.2em] text-black/65">
                      {service.number}
                    </span>
                  )}
                  <h3 className="max-w-[560px] text-3xl font-bold leading-[1.05] tracking-[-0.04em] sm:text-4xl lg:text-[44px]">
                    {service.title}
                  </h3>
                  <p className="mt-4 max-w-[520px] text-base leading-[1.45] text-black/80 sm:text-lg">
                    {detailed ? service.servicesCopy : service.homeCopy}
                  </p>
                  <a
                    href={detailed ? "/contact" : "/services"}
                    className="mt-7 inline-flex items-center justify-between gap-10 rounded-full bg-white px-5 py-2.5 text-[16px] font-bold text-black transition-colors duration-200 hover:bg-black hover:text-white"
                  >
                    <span>{detailed ? "Send Message" : "View All Services"}</span>
                    <ArrowIcon />
                  </a>
                </div>

                <div className={cn("relative", detailed ? "lg:-my-20 lg:-mr-10" : "lg:-my-12 lg:-mr-8")}>
                  <div className="overflow-hidden rounded-[12px] shadow-[0_28px_70px_rgba(0,0,0,0.22)]">
                    <img
                      src={service.image}
                      alt={service.title}
                      className={cn(
                        "aspect-[16/11] w-full object-cover transition-transform duration-700 group-hover:scale-105 lg:aspect-auto",
                        detailed ? "lg:h-[540px]" : "lg:h-[390px]",
                      )}
                    />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {!detailed && (
          <div data-reveal className="mt-20 flex justify-center lg:mt-28">
            <a href="/services" className="mm-btn-dark">
              <span>View All Services</span>
              <ArrowIcon />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

function OurGoalSection() {
  return (
    <section className="bg-[#EFEFEF] px-6 py-24 lg:px-16 lg:py-32">
      <div className="mx-auto grid w-full max-w-[1800px] gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <div data-reveal>
          <h2 className="text-4xl font-bold leading-[1.02] tracking-[-0.04em] text-black sm:text-5xl lg:text-6xl">
            Our Goal
          </h2>
          <span className="mt-5 block h-1.5 w-16 rounded-full bg-[#89BF89]" aria-hidden="true" />
        </div>
        <div data-reveal className="space-y-6">
          <p className="text-lg leading-[1.55] text-black/85 sm:text-xl">
            Our goal is simple: to go behind-the-scenes of some of today’s most exciting events and conferences to provide you with the tools you need as both a consumer and professional to enable you to make smart decisions that affect your daily life, your business, your career. Additionally, we will bring you original special events programming highlighting this exciting profession.
          </p>
          <p className="text-lg font-bold leading-[1.5] text-black sm:text-xl">
            So, sit back, relax, point, click and experience the Special Events Channel. Enjoy!
          </p>
        </div>
      </div>
    </section>
  );
}

function ConnectSection({ isPage = false }: { isPage?: boolean }) {
  return (
    <section className={cn("bg-[#89BF89] px-6 py-24 lg:px-16 lg:py-32", isPage && "pt-36 lg:pt-44")}>
      <div className="mx-auto grid w-full max-w-[1800px] grid-cols-1 gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <div data-reveal>
          <p className="inline-block rounded-full bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-black">
            LET&apos;S CONNECT
          </p>
          {isPage ? (
            <h1 className="mt-4 text-[clamp(2.75rem,5.5vw,4.75rem)] font-bold leading-[0.98] tracking-[-0.05em] text-black">
              Connect with Special Events Channel
            </h1>
          ) : (
            <h2 className="mt-4 text-4xl font-bold leading-[1.02] tracking-[-0.04em] text-black sm:text-5xl lg:text-6xl">
              Connect with Special Events Channel
            </h2>
          )}
          <p className="mt-6 text-lg font-medium leading-[1.5] text-black/75 sm:text-xl">
            Every Connection Has a Beginning
          </p>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}

function AboutPage() {
  return (
    <section className="bg-[#F5F6F5] px-6 pb-24 pt-36 lg:px-16 lg:pb-32 lg:pt-44">
      <div className="mx-auto grid max-w-[1800px] gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div data-reveal className="space-y-6 text-black">
          <h1 className="text-[clamp(2.75rem,6vw,5.25rem)] font-bold leading-[0.98] tracking-[-0.05em]">
            Get to Know Us
          </h1>
          <p className="text-lg leading-[1.55] sm:text-xl">
            Welcome to the Special Events Channel – your all-access pass to some of the most exclusive and exciting events, meetings, and conferences. From audio and web-casts to newsletters and local events, we hope to bring you this and more.
          </p>
          <p className="text-lg leading-[1.55]">
            As an industry-focused media platform, we highlight the people, planning, and programming behind today&apos;s live gatherings.
          </p>
          <p className="text-lg leading-[1.55]">
            Whether you are an event professional or an engaged audience member, we share practical perspectives to keep you informed and inspired.
          </p>
        </div>
        <div
          data-reveal
          className="overflow-hidden rounded-[12px] border-[10px] border-[#89BF89]"
        >
          <img
            src={images.venue}
            alt="Special Events Channel"
            className="aspect-[16/11] w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}

function ServicesPage() {
  return (
    <>
      <section className="bg-[#F5F6F5] px-6 pb-20 pt-36 text-center lg:px-16 lg:pb-24 lg:pt-44">
        <div className="mx-auto max-w-4xl">
          <div data-reveal>
            <h1 className="text-[clamp(2.75rem,6vw,5.25rem)] font-bold leading-[0.98] tracking-[-0.05em] text-black">
              What We Do
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-[1.5] text-black/85 sm:text-xl">
              Editorial coverage, research reports, broadcasts, and industry discussions for meetings and special events.
            </p>
          </div>
        </div>
      </section>
      <WhatWeDoSection detailed />
    </>
  );
}

function ContactPage() {
  return <ConnectSection isPage />;
}

function ContactForm() {
  const [status, setStatus] = useState<ContactState>("idle");
  const [statusMessage, setStatusMessage] = useState(
    "By submitting, you agree to be contacted regarding your inquiry. We respect your privacy.",
  );
  const [message, setMessage] = useState("");
  const startedAt = useRef(Math.floor(Date.now() / 1000));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const honeypot = String(formData.get("companyWebsite") ?? "").trim();
    const lastSent = Number(window.localStorage.getItem("sec:lastContact") ?? 0);

    if (honeypot) {
      setStatus("error");
      setStatusMessage("Spam validation failed. Please refresh and try again.");
      return;
    }

    if (Date.now() - lastSent < 20_000) {
      setStatus("error");
      setStatusMessage("Please wait a moment before sending another message.");
      return;
    }

    if (message.trim().length < 20 || message.length > 900) {
      setStatus("error");
      setStatusMessage("Please keep your message between 20 and 900 characters.");
      return;
    }

    setStatus("sending");
    setStatusMessage("Validating and sending your inquiry...");

    try {
      const response = await fetch("/contact-handler.php", {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
      });
      const result = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;

      if (!response.ok || !result?.ok) {
        throw new Error(result?.message ?? "Unable to send the message.");
      }

      window.localStorage.setItem("sec:lastContact", String(Date.now()));
      setStatus("success");
      setStatusMessage("Your message was sent. The Special Events Channel team will reply by email.");
      form.reset();
      setMessage("");
    } catch (error) {
      const fallback = error instanceof Error ? error.message : "Message service unavailable.";
      setStatus("error");
      setStatusMessage(`${fallback} You can also email info@specialeventschannel.com.`);
    }
  };

  return (
    <form
      data-reveal
      onSubmit={handleSubmit}
      className="relative w-full rounded-[12px] border-2 border-black bg-white p-6 sm:p-10"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-bold text-black">
          Name
          <input
            name="name"
            required
            maxLength={80}
            className="w-full rounded-[12px] border border-black/20 bg-[#EFEFEF] px-4 py-3.5 text-base text-black outline-none transition focus:border-black focus:bg-white"
            placeholder="Name"
          />
        </label>
        <label className="grid gap-2 text-sm font-bold text-black">
          Email
          <input
            name="email"
            required
            type="email"
            maxLength={120}
            className="w-full rounded-[12px] border border-black/20 bg-[#EFEFEF] px-4 py-3.5 text-base text-black outline-none transition focus:border-black focus:bg-white"
            placeholder="Email"
          />
        </label>
        <label className="grid gap-2 text-sm font-bold text-black sm:col-span-2">
          Company / Organization
          <input
            name="interest"
            required
            maxLength={120}
            className="w-full rounded-[12px] border border-black/20 bg-[#EFEFEF] px-4 py-3.5 text-base text-black outline-none transition focus:border-black focus:bg-white"
            placeholder="Company / Organization"
          />
        </label>
        <label className="grid gap-2 text-sm font-bold text-black sm:col-span-2">
          How Can We Help?
          <textarea
            name="message"
            required
            maxLength={900}
            rows={5}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className="w-full resize-none rounded-[12px] border border-black/20 bg-[#EFEFEF] px-4 py-3.5 text-base text-black outline-none transition focus:border-black focus:bg-white"
            placeholder="How Can We Help?"
          />
        </label>
      </div>
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label>
          Company website
          <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="startedAt" value={startedAt.current} />
      <input type="hidden" name="formVersion" value="sec-v1" />
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p
          className={cn(
            "text-sm leading-6",
            status === "success" ? "font-semibold text-black" : status === "error" ? "font-semibold text-black" : "text-black/65",
          )}
        >
          {statusMessage}
        </p>
        <button type="submit" disabled={status === "sending"} className="mm-btn-dark disabled:cursor-wait disabled:opacity-60">
          <span>{status === "sending" ? "Sending" : "Send Message"}</span>
          <ArrowIcon />
        </button>
      </div>
    </form>
  );
}

function SiteFooter({ page }: { page: PageKey }) {
  return (
    <footer className="bg-black px-6 pb-10 pt-20 text-white lg:px-16">
      <div className="mx-auto max-w-[1800px]">
        <div className="grid grid-cols-1 gap-12 pb-16 md:grid-cols-3">
          <div>
            <a href="/" className="inline-flex rounded-[12px] bg-white px-4 py-2.5">
              <img
                src="/images/logo.png"
                alt="Special Events Channel"
                className="h-12 w-auto object-contain sm:h-14"
              />
            </a>
            <p className="mt-6 text-sm leading-6 text-white/75">everyday is a special event</p>
          </div>

          <div>
            <div className="flex flex-col gap-3">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  className={cn(
                    "w-fit text-base font-bold tracking-[-0.02em] transition",
                    page === item.key ? "text-[#89BF89]" : "text-white hover:text-[#BBD6BB]",
                  )}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <p className="text-lg font-bold tracking-[-0.02em] text-white">Need Help Planning your event?</p>
              <a
                href="https://renaissanceevents.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-2 inline-block"
              >
                <p className="text-base font-bold text-[#89BF89] transition group-hover:text-white">
                  Trust the Experts.
                </p>
                <p className="mt-3 text-sm font-bold uppercase tracking-[0.22em] text-white/75 transition group-hover:text-[#89BF89]">
                  RENAISSANCE
                </p>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/15 pt-8 text-xs font-bold uppercase tracking-[0.14em] text-white/60">
          <p>© 2026 SPECIAL EVENTS CHANNEL. ALL RIGHTS RESERVED.</p>
        </div>
      </div>
    </footer>
  );
}
