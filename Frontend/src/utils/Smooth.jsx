import { useEffect } from "react";
import Lenis from "lenis";

// Smooth scrolling for the public site. It stays off for visitors who ask their
// device for less motion, and is cleaned up when they leave these pages.
const Smooth = ({ children }) => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const lenis = new Lenis({ duration: 1.5, autoRaf: true });
    return () => lenis.destroy();
  }, []);

  return children;
};

export default Smooth;
