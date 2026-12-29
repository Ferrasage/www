import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";

import {
  Header,
  Hero,
  Expertise,
  Partners,
  OurServices,
  ProjectsApp,
  ProductsApp,
  IterateApp,
  Product,
  InnovativeConcepts,
  Founder,
  Contact,
  Ntp,
  Footer,
  ScrollToTop,
} from "../components";
import { PROJECTS_ID } from "../data/app";
import { useAppAccess, useSmoothScroll, useScrollPosition } from "../hooks";

function HomePage() {
  const heroSectionRef = useRef(null);
  const { scrollToSection } = useSmoothScroll();
  const showScrollTop = useScrollPosition(heroSectionRef);
  const location = useLocation();
  const access = useAppAccess();
  const shared = location.hash === `#${PROJECTS_ID}`;

  // Arriving from another page with a target section (e.g. from the founder page).
  useEffect(() => {
    const id = location.state?.scrollTo;
    if (id) setTimeout(() => scrollToSection(id), 50);
  }, [location.state, scrollToSection]);

  // The browser looks for the section before React has drawn it, so go there again.
  useEffect(() => {
    if (!shared) return;
    const go = () => document.getElementById(PROJECTS_ID)?.scrollIntoView({ behavior: "instant" });
    go();
    // Pictures above it still load and push it down.
    if (document.readyState === "complete") return;
    window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, [shared]);

  return (
    <>
      <div className="min-h-screen bg-slate-900 text-slate-300">
        <Header onNavigate={scrollToSection} />

        <main className="mt-12">
          <Hero ref={heroSectionRef} onNavigate={scrollToSection} />
          <Expertise />
          <Partners />
          {(access === "granted" || shared) && (
            <>
              <ProjectsApp />
              <ProductsApp />
              <IterateApp />
            </>
          )}
          <Product />
          <InnovativeConcepts />
          <OurServices />
          <Founder />
          <Contact />
          <ScrollToTop show={showScrollTop} />
        </main>

        <Footer showFounderLink />

        <Analytics />
      </div>
    </>
  );
}

export default HomePage;
