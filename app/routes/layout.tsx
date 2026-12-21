import { Outlet, useNavigation } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import Header from "~/components/common/Header";
import Footer from "~/components/common/Footer";

export default function Layout() {
  const navigation = useNavigation();
  const loading = navigation.state === "loading";

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-ocean-800 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <AnimatePresence>
        {loading && (
          <motion.div
            key="route-progress"
            role="progressbar"
            aria-label="Loading page"
            className="fixed inset-x-0 top-0 z-[70] h-0.5 origin-left bg-coral-500"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 0.85, transition: { duration: 1.6, ease: "easeOut" } }}
            exit={{ scaleX: 1, opacity: 0, transition: { duration: 0.25 } }}
          />
        )}
      </AnimatePresence>
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
