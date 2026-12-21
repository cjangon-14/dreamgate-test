import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  { rel: "preconnect", href: "https://images.unsplash.com" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT@9..144,400..700,0..100&display=swap",
  },
  { rel: "icon", href: "/favicon.ico" },
];

export function meta() {
  return [
    { title: "Dream Gate Waterpark & Resort" },
    { name: "theme-color", content: "#0b3b4f" },
  ];
}

export function Layout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Smooth scrolling, skipped for visitors who prefer reduced motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis();
    (window as unknown as { __lenis: Lenis | null }).__lenis = lenis;
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      (window as unknown as { __lenis: Lenis | null }).__lenis = null;
    };
  }, []);

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let title = "Something went wrong";
  let details = "An unexpected error occurred. Please try again in a moment.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      title = "This page drifted away";
      details = "We couldn't find the page you were looking for.";
    } else {
      details = error.statusText || details;
    }
  } else if (import.meta.env.DEV && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="flex min-h-screen items-center bg-shell">
      <div className="container-resort py-24">
        <p className="eyebrow">Dream Gate</p>
        <h1 className="display-lg mt-3 text-ocean-900">{title}</h1>
        <p className="mt-4 max-w-lg text-lg text-ink-soft">{details}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="btn-ocean">Back to home</Link>
          <Link to="/booking" className="btn-ghost-dark">Book a visit</Link>
        </div>
        {stack && (
          <pre className="mt-10 max-h-80 overflow-auto rounded-xl bg-ocean-950 p-4 text-xs text-white/80">
            <code>{stack}</code>
          </pre>
        )}
      </div>
    </main>
  );
}
