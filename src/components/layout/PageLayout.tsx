import { ReactNode, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CommandPalette from "./CommandPalette";
import ScrollProgress from "@/components/shared/ScrollProgress";

type PageLayoutProps = {
  children: ReactNode;
  title?: string;
  description?: string;
};

const PageLayout = ({ children, title, description }: PageLayoutProps) => {
  const { pathname } = useLocation();
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    document.title = title ? `${title} | Soham Panchal` : "Soham Panchal | Engineer, Writer, Photographer";

    if (description) {
      document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    }
  }, [title, description]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <ScrollProgress />
      <a
        href="#main-content"
        className="fixed left-4 top-3 z-[70] -translate-y-20 rounded-full bg-foreground px-4 py-2 text-sm text-background transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <Navbar onOpenCommand={() => setCommandOpen(true)} />
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
      <motion.main
        key={pathname}
        id="main-content"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="pt-16"
      >
        {children}
      </motion.main>
      <Footer />
    </div>
  );
};

export default PageLayout;
