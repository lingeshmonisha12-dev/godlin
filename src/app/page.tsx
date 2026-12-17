import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { ProjectShowcase } from "@/components/sections/ProjectShowcase";
import { Services } from "@/components/sections/Services";
import { Footer } from "@/components/layout/Footer";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <ProjectShowcase />
        <About />
        <Services />
        <Contact
          endpoint={process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ?? ""}
          accessKey={process.env.NEXT_PUBLIC_CONTACT_ACCESS_KEY || undefined}
        />
      </main>
      <Footer />
    </>
  );
}
