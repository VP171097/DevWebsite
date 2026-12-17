import React, { useState, useEffect, lazy, Suspense } from "react";
import Sidebar from "./heroSection/sidebar";
import About from "./pages/about";
import HeroSection from "./heroSection/heroSection";
import { Particles } from "@/components/magicui/particles";
import LandingPage from "./landing/landingPage";
import { ScrollProgress } from "@/components/magicui/scroll-progress";
import Preloader from "@/components/ui/preloader";
import ContactSection from "./pages/contact";
import Footer from "@/components/layouts/footer";
import { useConfig } from "@/context/ConfigContext";
import Header from "@/components/layouts/header";
import ScrollToTop from "@/components/ui/ScrollToTop";
import CustomCursor from "@/components/ui/CustomCursor";
// Loaded on demand: the notes page pulls a PDF viewer that the
// home page never needs.
const NotesPage = lazy(() => import("./pages/NotesPage"));
import ChatWidget from "@/components/ui/ChatWidget";
import { usePrefersReducedMotion } from "@/lib/useReducedMotion";

const App = () => {
  const [showDelayFinished, setShowDelayFinished] = useState(false);
  const { loading: configLoading } = useConfig();
  const reducedMotion = usePrefersReducedMotion();

  // Check if current route is the standalone DE Notes page
  const isNotesRoute = () => {
    if (typeof window === "undefined") return false;
    const urlParams = new URLSearchParams(window.location.search);
    const pageParam = urlParams.get("page");
    const hash = window.location.hash;
    const pathname = window.location.pathname;

    return (
      pageParam === "notes" ||
      hash === "#/notes" ||
      hash === "#notes-page" ||
      pathname.endsWith("/notes") ||
      pathname.endsWith("/notes.html")
    );
  };

  const isNotes = isNotesRoute();

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowDelayFinished(true);
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  const stillLoading = configLoading || !showDelayFinished;

  if (stillLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black z-50">
        <Preloader />
      </div>
    );
  }

  // Standalone DE Notes page when opened in new tab
  if (isNotes) {
    return (
      <Suspense fallback={<Preloader />}>
        <NotesPage />
      </Suspense>
    );
  }

  return (
    <div className="relative">
      {/* Cinematic ambient backdrop (CSS only) */}

      {/* Sparse data particles — skipped for reduced-motion visitors */}
      {!reducedMotion && (
        <Particles
          className="fixed inset-0 -z-10"
          quantity={60}
          ease={60}
          color="#f59e0b"
          refresh
        />
      )}

      <ScrollProgress />
      <CustomCursor />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-amber-500 focus:text-slate-950 focus:font-bold"
      >
        Skip to content
      </a>

      <Header />

      <main id="main-content">

      <LandingPage />

      {/* Profile card sits beside About; every section below spans full width */}
      <section className="flex mt-8 flex-col md:flex-row w-full max-w-[1700px] mx-auto px-4 sm:px-6 xl:px-10 items-start xl:gap-10 z-10">
        <div className="w-full md:w-80 shrink-0">
          <Sidebar />
        </div>
        <div id="about" className="flex-1 min-w-0 w-full scroll-mt-24">
          <About />
        </div>
      </section>

      <section className="w-full max-w-[1700px] mx-auto px-4 sm:px-6 xl:px-10 z-10">
        <HeroSection />
      </section>

        <section id="contact" className="flex justify-between flex-col mb-5 scroll-mt-24">
          <ContactSection />
        </section>
      </main>

      <footer>
        <Footer />
      </footer>

      {/* Floating Back to Top Button */}
      <ScrollToTop />
      <ChatWidget />
    </div>
  );
};

export default App;
