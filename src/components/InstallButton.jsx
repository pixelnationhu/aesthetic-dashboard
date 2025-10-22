import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download } from "lucide-react";

export default function InstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [theme, setTheme] = useState("light");

  // Detect system theme (for styling)
  useEffect(() => {
    const darkMode = window.matchMedia("(prefers-color-scheme: dark)");
    setTheme(darkMode.matches ? "dark" : "light");
    const listener = (e) => setTheme(e.matches ? "dark" : "light");
    darkMode.addEventListener("change", listener);
    return () => darkMode.removeEventListener("change", listener);
  }, []);

  // Listen for install prompt
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // Button click → show install prompt
  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      console.log("✅ App installed");
      setVisible(false);
    }
    setDeferredPrompt(null);
  };

  // Hide if already installed
  useEffect(() => {
    window.addEventListener("appinstalled", () => setVisible(false));
  }, []);

  if (!visible) return null;

  // --- Styling based on theme ---
  const buttonStyle =
    theme === "dark"
      ? "bg-gradient-to-br from-amber-700/90 to-amber-600/70 hover:from-amber-600 hover:to-amber-500 text-white shadow-[0_0_20px_rgba(255,193,7,0.3)]"
      : "bg-gradient-to-br from-amber-200/80 to-amber-100/70 hover:from-amber-100 hover:to-amber-50 text-amber-900 shadow-[0_0_20px_rgba(255,200,150,0.5)]";

  return (
    <motion.button
      onClick={handleInstall}
      initial={{ opacity: 0, scale: 0.8, y: 40 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 12 }}
      className={`fixed bottom-6 right-6 px-5 py-3 rounded-2xl font-medium backdrop-blur-xl border border-white/20 flex items-center gap-2 cursor-pointer ${buttonStyle}`}
    >
      <motion.span
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 1.6, repeat: Infinity }}
      >
        <Download className="w-5 h-5" />
      </motion.span>
      Telepítés
    </motion.button>
  );
}
