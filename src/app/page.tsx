import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { PortalGradient } from "@/components/sections/PortalGradient";
import { ProjectShowcase } from "@/components/sections/ProjectShowcase";
import { ProjectsIntro } from "@/components/sections/ProjectsIntro";
import { Services } from "@/components/sections/Services";
import { Footer } from "@/components/layout/Footer";
import { CreativeMotion } from "@/components/ui/CreativeMotion";

export default function Home() {
  return (
    <main>
      <CreativeMotion />
      <Hero />
      <ProjectsIntro />
      <ProjectShowcase />
      <PortalGradient />
      <About />
      <Services />
      <Contact
        endpoint={process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ?? ""}
        accessKey={process.env.NEXT_PUBLIC_CONTACT_ACCESS_KEY || undefined}
      />
      <Footer />
    </main>
  );
}
