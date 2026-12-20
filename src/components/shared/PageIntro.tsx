import { ReactNode } from "react";
import { motion } from "framer-motion";

type PageIntroProps = {
  kicker: string;
  title: ReactNode;
  lead: string;
  aside?: ReactNode;
  className?: string;
};

const ease = [0.22, 1, 0.36, 1] as const;

const PageIntro = ({ kicker, title, lead, aside, className = "" }: PageIntroProps) => (
  <header className={`grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end ${className}`}>
    <div className="max-w-3xl">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease }}
        className="page-kicker"
      >
        {kicker}
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.06, ease }}
        className="page-title mt-5 text-balance"
      >
        {title}
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.12, ease }}
        className="page-lead mt-6 max-w-2xl"
      >
        {lead}
      </motion.p>
    </div>
    {aside ? (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, delay: 0.18, ease }}
      >
        {aside}
      </motion.div>
    ) : null}
  </header>
);

export default PageIntro;
