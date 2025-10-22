import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import InstallButton from "./components/InstallButton";

/**
 * Pixelnation Aesthetic Dashboard – v5 (Smart Edition)
 * Újdonságok:
 * - Pomodoro / Fókusz mód OVERLAY (kitakar mindent, köridő animáció, hang, vibrálás)
 * - Napi reflexió (mood + rövid jegyzet) és Daily Summary (előző nap összegzése)
 * - Téma-paletták (Soft Pastel, Sunset, Sage, Midnight) + light/dark
 * - Widget Manager (kapcsolható modulok)
 * - API alapú idézet (Quotable) fallbackkel a saját listára
 * - Finomított blur/árnyék/hierarchia + micro-interakciók
 */

const DEFAULT_ACCENT = "#c49b6c";
const BG_GALLERY = [
  "https://i.pinimg.com/1200x/e4/b3/19/e4b3198a9bec454d235c21c2617eddb2.jpg",
  "https://i.pinimg.com/736x/d4/d4/a4/d4d4a4b9c553316ed36ca47cacec02b0.jpg",
  "https://i.pinimg.com/736x/25/de/19/25de194db80d2d10f503d263dad12d09.jpg",
  "https://i.pinimg.com/1200x/eb/49/34/eb49341033c16d45a854cfa4f73eb553.jpg",
  "https://i.pinimg.com/736x/e5/de/ee/e5deee0fcc67fa5d60e20c5a2158de75.jpg",
  "https://i.pinimg.com/1200x/9d/e1/a0/9de1a04d2e76d3f8fa6c7f4062cdbcec.jpg",
];

const QUOTES_FALLBACK = [
  "A napod olyan lesz, amilyenné teszed.",
  "A nyugalom a kreativitás otthona.",
  "Lélegezz mélyet, és kezdd újra.",
  "Kis lépésekből lesznek a nagy változások.",
  "Engedd, hogy ma is inspiráljon valami apróság.",
];

const MOODS = ["✨ Nyugodt", "🔥 Motivált", "🌿 Kreatív", "☁️ Pihentető"];

// Mood-driven subtle accents (nem írják felül a beállított accentet)
const MOOD_STYLES = {
  "✨ Nyugodt": { ring: "ring-rose-200/40", glow: "shadow-[0_0_40px_rgba(244,114,182,0.18)]" },
  "🔥 Motivált": { ring: "ring-red-300/40", glow: "shadow-[0_0_40px_rgba(239,68,68,0.22)]" },
  "🌿 Kreatív": { ring: "ring-emerald-300/40", glow: "shadow-[0_0_40px_rgba(16,185,129,0.22)]" },
  "☁️ Pihentető": { ring: "ring-sky-300/40", glow: "shadow-[0_0_40px_rgba(96,165,250,0.22)]" },
};

// Paletták (CSS változókkal)
const PALETTES = {
  pastel: {
    name: "🍑 Soft Pastel",
    vars: { "--bg-tint": "rgba(255,255,255,0.08)", "--card": "rgba(255,255,255,0.12)", "--ink": "255,255,255" },
  },
  sunset: {
    name: "🌆 Sunset",
    vars: { "--bg-tint": "rgba(255,173,133,0.10)", "--card": "rgba(255,173,133,0.16)", "--ink": "255,255,255" },
  },
  sage: {
    name: "🌿 Sage",
    vars: { "--bg-tint": "rgba(147,197,114,0.10)", "--card": "rgba(147,197,114,0.16)", "--ink": "245,250,245" },
  },
  midnight: {
    name: "🌙 Midnight",
    vars: { "--bg-tint": "rgba(4,6,20,0.55)", "--card": "rgba(17,24,39,0.55)", "--ink": "235,241,255" },
  },
};

const AMBIENT_SOURCES = {
  click: process.env.PUBLIC_URL + "/sounds/mouse-click.mp3",
  rain: process.env.PUBLIC_URL + "/sounds/lofi-rain.mp3",
  typing: process.env.PUBLIC_URL + "/sounds/lofi-rain.mp3",
  lofi: process.env.PUBLIC_URL + "/sounds/lofi-ambient.mp3",
  piano: process.env.PUBLIC_URL + "/sounds/lofi-piano.mp3",
};
const MOOD_TO_AMBIENT = { "✨ Nyugodt": "rain", "🔥 Motivált": "lofi", "🌿 Kreatív": "typing", "☁️ Pihentető": "piano" };

function todayKey() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}
function ydayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

const cardVariants = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } } };

export default function AestheticDashboard() {
  // ====== Settings
  
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");
  const [palette, setPalette] = useState(localStorage.getItem("palette") || "pastel");
  const [accent, setAccent] = useState(localStorage.getItem("accent") || DEFAULT_ACCENT);
  const [bgMode, setBgMode] = useState(localStorage.getItem("bgMode") || "random");
  const [bgUrl, setBgUrl] = useState(localStorage.getItem("bgUrl") || "");
  const [galleryPick, setGalleryPick] = useState(localStorage.getItem("galleryPick") || BG_GALLERY[0]);
  const [settingsOpen, setSettingsOpen] = useState(false);
const QUESTIONS = [
  "Mi az, amiért ma hálás vagy?",
  "Mi inspirált ma leginkább?",
  "Mit szeretnél holnap másképp csinálni?",
  "Mi okozott ma örömöt?",
  "Mi az, amit ma megtanultál magadról?",
];

const [questionIndex, setQuestionIndex] = useState(0);
const [dailyAnswer, setDailyAnswer] = useState("");

const saveDailyAnswer = () => {
localStorage.setItem(`dailyAnswer_${todayKey()}`, dailyAnswer);
};

  // Widget manager
  const [widgets, setWidgets] = useState(
    JSON.parse(localStorage.getItem("widgets") || '{"todos":true,"moodChart":true,"goals":true,"notes":true,"weekly":true,"reminders":true,"reflection":true,"summary":true}')
  );

  // ====== Core feature state
  const [quote, setQuote] = useState("");
  const [mood, setMood] = useState(localStorage.getItem("mood") || MOODS[0]);
  const [time, setTime] = useState("");
  const [bgImage, setBgImage] = useState(localStorage.getItem("bgImage") || BG_GALLERY[0]);
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState(localStorage.getItem("city") || "Hely keresése…");
  const [coords, setCoords] = useState(JSON.parse(localStorage.getItem("coords") || '{"lat":47.5,"lon":19.0}'));

  // Todos
  const [tasks, setTasks] = useState(JSON.parse(localStorage.getItem("tasks") || "[]"));
  const [taskInput, setTaskInput] = useState("");

  // Daily goals
  const [goals, setGoals] = useState(JSON.parse(localStorage.getItem("goals") || "[]"));
  const [goalInput, setGoalInput] = useState("");
  const [goalsDate, setGoalsDate] = useState(localStorage.getItem("goalsDate") || todayKey());

  // Mood history
  const [moodLog, setMoodLog] = useState(JSON.parse(localStorage.getItem("moodLog") || "{}"));

  // Reflection (napi rövid megjegyzés a hangulathoz)
  const [reflections, setReflections] = useState(JSON.parse(localStorage.getItem("reflections") || "{}"));
  const [reflectionInput, setReflectionInput] = useState("");

  // Daily summary (előző nap)
  const [ySummary, setYSummary] = useState(JSON.parse(localStorage.getItem("ySummary") || "null"));

  // ====== Ambient állapot
  const ambientRef = useRef(null);
  const clickRef = useRef(null);
  const [ambientMode, setAmbientMode] = useState(localStorage.getItem("ambientMode") || "auto");
  const [ambientPaused, setAmbientPaused] = useState(JSON.parse(localStorage.getItem("ambientPaused") || "false"));
  const [volume, setVolume] = useState(parseFloat(localStorage.getItem("ambientVolume") || "0.5"));

  // ====== Pomodoro / Focus overlay
  const [focusOpen, setFocusOpen] = useState(false);
  const [focusMinutes, setFocusMinutes] = useState(Number(localStorage.getItem("focusMinutes") || 25));
  const [focusSecondsLeft, setFocusSecondsLeft] = useState(0);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusCycles, setFocusCycles] = useState(Number(localStorage.getItem("focusCycles") || 4)); // pl. 4x25
  const focusTimerRef = useRef(null);

  // ====== Extra szekciók állapota
  const [notes, setNotes] = useState(localStorage.getItem("notes") || "");
  const [reminders, setReminders] = useState(JSON.parse(localStorage.getItem("reminders") || "[]")); // [{id,title,target,done:false}]
  const [remTitle, setRemTitle] = useState("");
  const [remMinutes, setRemMinutes] = useState("");

  // ====== Effects: theme/palette & settings persistence
  // useEffect az AestheticDashboard-ban
  useEffect(() => {
 const savedAnswer = localStorage.getItem(`dailyAnswer_${todayKey()}`);
  if (savedAnswer) setDailyAnswer(savedAnswer);
}, []);
useEffect(() => {
  async function analyzeBrightness(url) {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const reader = new FileReader();

      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 50;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, 50, 50);
          const data = ctx.getImageData(0, 0, 50, 50).data;
          let brightness = 0;
          for (let i = 0; i < data.length; i += 4) {
            brightness +=
              0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          }
          brightness /= 2500;

          console.log("Brightness:", brightness);

          document.documentElement.style.setProperty(
            "--card-contrast",
            brightness > 160
              ? "rgba(0,0,0,0.45)"
              : "rgba(255,255,255,0.08)"
          );
        };
        img.src = reader.result;
      };

      reader.readAsDataURL(blob);
    } catch (err) {
      console.warn("Brightness check failed:", err);
    }
  }

  analyzeBrightness(bgImage);
}, [bgImage]);


  useEffect(() => {
  document.documentElement.classList.toggle("dark", theme === "dark");
  localStorage.setItem("theme", theme);

  // Auto palette tint adjustment
  const tint = theme === "dark" ? "rgba(10,10,15,0.55)" : "rgba(255,255,255,0.35)";
  const card = theme === "dark" ? "rgba(25,25,30,0.55)" : "rgba(255,255,255,0.25)";
  const ink = theme === "dark" ? "245,245,255" : "15,15,25";

  document.documentElement.style.setProperty("--bg-tint", tint);
  document.documentElement.style.setProperty("--card", card);
  document.documentElement.style.setProperty("--ink", ink);
}, [theme]);

  useEffect(() => {
    localStorage.setItem("palette", palette);
    // Alkalmazzuk a CSS változókat
    const vars = PALETTES[palette]?.vars || PALETTES.pastel.vars;
    Object.entries(vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
  }, [palette]);

  useEffect(() => localStorage.setItem("accent", accent), [accent]);
  useEffect(() => {
    localStorage.setItem("bgMode", bgMode);
    localStorage.setItem("bgUrl", bgUrl);
    localStorage.setItem("galleryPick", galleryPick);
  }, [bgMode, bgUrl, galleryPick]);

  useEffect(() => localStorage.setItem("widgets", JSON.stringify(widgets)), [widgets]);

  // Time – local time
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    };
    update();
    const t = setInterval(update, 60 * 1000);
    return () => clearInterval(t);
  }, []);

  // Geolocation -> coords -> city name + weather
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setCoords({ lat, lon });
        localStorage.setItem("coords", JSON.stringify({ lat, lon }));
        fetch(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&language=hu`)
          .then((r) => r.json())
          .then((d) => {
            const name = d?.results?.[0]?.name || "Ismeretlen hely";
            setCity(name);
            localStorage.setItem("city", name);
          })
          .catch(() => {});
      },
      () => {}
    );
  }, []);

  // Weather
  useEffect(() => {
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true&timezone=auto`
    )
      .then((r) => r.json())
      .then((d) => setWeather(d.current_weather))
      .catch(() => setWeather(null));
  }, [coords.lat, coords.lon]);

  // Quote – API + fallback
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("https://api.quotable.io/random");
        const j = await r.json();
        if (!cancelled && j?.content) setQuote(j.content);
      } catch {
        if (!cancelled) setQuote(QUOTES_FALLBACK[Math.floor(Math.random() * QUOTES_FALLBACK.length)]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Background választás
  useEffect(() => {
    let chosen = BG_GALLERY[0];
    if (bgMode === "random") chosen = BG_GALLERY[Math.floor(Math.random() * BG_GALLERY.length)];
    if (bgMode === "gallery") chosen = galleryPick;
    if (bgMode === "url" && bgUrl) chosen = bgUrl;
    setBgImage(chosen);
    localStorage.setItem("bgImage", chosen);
  }, [bgMode, bgUrl, galleryPick]);

  // Persist core
  useEffect(() => localStorage.setItem("tasks", JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem("goals", JSON.stringify(goals)), [goals]);
  useEffect(() => localStorage.setItem("goalsDate", goalsDate), [goalsDate]);
  useEffect(() => localStorage.setItem("notes", notes), [notes]);
  useEffect(() => localStorage.setItem("reminders", JSON.stringify(reminders)), [reminders]);
  useEffect(() => localStorage.setItem("reflections", JSON.stringify(reflections)), [reflections]);
  useEffect(() => localStorage.setItem("ySummary", JSON.stringify(ySummary)), [ySummary]);

  // Daily goals auto-reset
  useEffect(() => {
    const key = todayKey();
    if (goalsDate !== key) {
      setGoals([]);
      setGoalsDate(key);
    }
  }, [goalsDate]);

  // Mood log
  useEffect(() => {
    localStorage.setItem("mood", mood);
    const key = todayKey();
    setMoodLog((prev) => {
      const next = { ...prev, [key]: mood };
      localStorage.setItem("moodLog", JSON.stringify(next));
      return next;
    });
  }, [mood]);

  // Daily Summary generálása reggel
  useEffect(() => {
    const key = todayKey();
    const yk = ydayKey();
    const lastSummaryDate = JSON.parse(localStorage.getItem("ySummary") || "null")?.date;
    if (lastSummaryDate === yk) return; // már készült
    const yMood = JSON.parse(localStorage.getItem("moodLog") || "{}")[yk] || null;
    const yTasks = JSON.parse(localStorage.getItem("tasks") || "[]");
    const yDone = yTasks.filter((t) => t.done);
    const yGoals = JSON.parse(localStorage.getItem("goals") || "[]");
    const yRefl = JSON.parse(localStorage.getItem("reflections") || "{}")[yk] || "";
    const summary = { date: yk, mood: yMood, doneCount: yDone.length, goalsCount: yGoals.length, note: yRefl };
    if (key !== yk) setYSummary(summary);
  }, []);

  // ====== Ambient init
  useEffect(() => {
    ambientRef.current = new Audio();
    ambientRef.current.loop = true;
    ambientRef.current.volume = volume;

    clickRef.current = new Audio(AMBIENT_SOURCES.click);
    clickRef.current.volume = 0.25;

    const firstTrackKey = ambientMode === "auto" ? MOOD_TO_AMBIENT[mood] : ambientMode;
    const firstUrl = AMBIENT_SOURCES[firstTrackKey] || AMBIENT_SOURCES.rain;
    ambientRef.current.src = firstUrl;

    if (!ambientPaused) {
      ambientRef.current.play().catch(() => {});
    }

    return () => {
      try {
        ambientRef.current?.pause();
      } catch (_) {}
      ambientRef.current = null;
      clickRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Volume persist
  useEffect(() => {
    if (ambientRef.current) ambientRef.current.volume = volume;
    localStorage.setItem("ambientVolume", String(volume));
  }, [volume]);

  // Ambient mode persist
  useEffect(() => {
    localStorage.setItem("ambientMode", ambientMode);
    if (ambientRef.current) {
      const key = ambientMode === "auto" ? MOOD_TO_AMBIENT[mood] : ambientMode;
      const url = AMBIENT_SOURCES[key];
      if (url) {
        const wasPlaying = !ambientPaused;
        ambientRef.current.src = url;
        if (wasPlaying) ambientRef.current.play().catch(() => {});
      }
    }
  }, [ambientMode, mood, ambientPaused]);

  useEffect(() => localStorage.setItem("ambientPaused", JSON.stringify(ambientPaused)), [ambientPaused]);

  // Auto ambient váltás mood alapján
  useEffect(() => {
    if (!ambientRef.current || ambientMode !== "auto") return;
    const key = MOOD_TO_AMBIENT[mood];
    const url = AMBIENT_SOURCES[key];
    if (url) {
      const wasPlaying = !ambientPaused;
      ambientRef.current.src = url;
      if (wasPlaying) ambientRef.current.play().catch(() => {});
    }
  }, [mood, ambientMode, ambientPaused]);

  // Emlékeztetők tick
  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now();
      setReminders((prev) =>
        prev.map((r) => {
          if (!r.done && r.target <= now) {
            try {
              clickRef.current.currentTime = 0;
              clickRef.current.play();
              if (navigator.vibrate) navigator.vibrate(200);
            } catch (_) {}
            return { ...r, done: true };
          }
          return r;
        })
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Focus overlay timer
  useEffect(() => {
    if (!focusRunning) return;
    if (focusSecondsLeft <= 0) {
      setFocusRunning(false);
      if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
      try {
        clickRef.current.currentTime = 0;
        clickRef.current.play();
      } catch (_) {}
      if (focusCycles > 1) {
        // következő ciklus
        setFocusCycles((c) => c - 1);
        setFocusSecondsLeft(focusMinutes * 60);
        setFocusRunning(true);
      }
      return;
    }
    focusTimerRef.current = setTimeout(() => setFocusSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(focusTimerRef.current);
  }, [focusRunning, focusSecondsLeft, focusCycles, focusMinutes]);

  const playClick = () => {
    try {
      if (clickRef.current) {
        clickRef.current.currentTime = 0;
        clickRef.current.play();
      }
    } catch (_) {}
  };

  const togglePlay = () => {
    playClick();
    if (!ambientRef.current) return;
    if (ambientRef.current.paused) {
      ambientRef.current.play().catch(() => {});
      setAmbientPaused(false);
    } else {
      ambientRef.current.pause();
      setAmbientPaused(true);
    }
  };

// Service Worker – telepíthetőség mobilon/desktopon
useEffect(() => {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .register(`${process.env.PUBLIC_URL}/service-worker.js`)
      .then(() => console.log("✅ Service Worker registered"))
      .catch((err) => console.warn("Service Worker error:", err));
  }
}, []);

useEffect(() => {
  let deferredPrompt;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    console.log("💡 Telepíthető az alkalmazás!");
    // opcionálisan itt jeleníthetsz meg egy saját gombot pl. “Telepítés Pixelnation”
  });
}, []);

  // Derived data: last 4 days
  const last4 = useMemo(() => {
    const arr = [];
    const d = new Date();
    for (let i = 3; i >= 0; i--) {
      const copy = new Date(d);
      copy.setDate(d.getDate() - i);
      const k = copy.toISOString().slice(0, 10);
      arr.push({ key: k, mood: moodLog[k] || null });
    }
    return arr;
  }, [moodLog]);

  const moodToColor = (m) => {
    if (m === "🔥 Motivált") return "#ef4444";
    if (m === "🌿 Kreatív") return "#10b981";
    if (m === "☁️ Pihentető") return "#60a5fa";
    return "#f472b6";
  };

  // Helpers – Tasks
  const addTask = () => {
    if (!taskInput.trim()) return;
    playClick();
    setTasks((prev) => [...prev, { text: taskInput.trim(), done: false }]);
    setTaskInput("");
  };
  const toggleTask = (i) => {
    playClick();
    setTasks((prev) => prev.map((t, idx) => (idx === i ? { ...t, done: !t.done } : t)));
  };
  const delTask = (i) => {
    playClick();
    setTasks((prev) => prev.filter((_, idx) => idx !== i));
  };

  // Helpers – Goals
  const addGoal = () => {
    if (!goalInput.trim()) return;
    playClick();
    setGoals((prev) => [...prev, goalInput.trim()]);
    setGoalInput("");
  };
  const removeGoal = (i) => {
    playClick();
    setGoals((prev) => prev.filter((_, idx) => idx !== i));
  };

  // Helpers – Reminders
  const addReminder = () => {
    const mins = parseFloat(remMinutes);
    if (!remTitle.trim() || isNaN(mins) || mins <= 0) return;
    playClick();
    const target = Date.now() + mins * 60 * 1000;
    const newR = { id: crypto.randomUUID(), title: remTitle.trim(), target, done: false };
    setReminders((prev) => [newR, ...prev]);
    setRemTitle("");
    setRemMinutes("");
  };
  const removeReminder = (id) => {
    playClick();
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };
  const remainingStr = (target) => {
    const ms = Math.max(0, target - Date.now());
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  // Reflection save
  const saveReflection = () => {
    const key = todayKey();
    const text = reflectionInput.trim();
    setReflections((prev) => {
      const next = { ...prev, [key]: text };
      return next;
    });
    setReflectionInput("");
    playClick();
  };

  // Current mood accents
  const accents = MOOD_STYLES[mood] || MOOD_STYLES["✨ Nyugodt"];

  // Kártya-dizájn helper
  const cardClass =
    "rounded-2xl p-5 sm:p-6 border border-white/15 backdrop-blur-2xl bg-white/10 dark:bg-black/20 shadow-[0_8px_30px_rgba(0,0,0,0.2)] transition";
<motion.div
  variants={cardVariants}
  initial="hidden"
  animate="show"
  className={cardClass}
  style={{ background: "var(--card-contrast)" }}
></motion.div>
  const ink = "rgb(var(--ink))";

  return (
    <div
      className={`min-h-screen relative overflow-hidden select-none ${theme === "dark" ? "dark" : ""}`}
      style={{ fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto" }}
    >
      {/* Background */}
      <motion.img
        key={bgImage}
        src={bgImage}
        alt="Background"
        className="absolute inset-0 w-full h-full object-cover"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      />
      <div className="absolute inset-0" style={{ background: "var(--bg-tint)" }} />

      {/* Top bar (sticky) */}
      <div className="sticky top-0 z-20 backdrop-blur-md bg-black/20 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between text-xs md:text-sm">
          <div className="text-white/95">
            <span className="opacity-90 font-medium tracking-wide">Pixelnation Aesthetic Dashboard</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white/80 hidden sm:inline">{city}</span>
            <button
              onClick={() => {
                playClick();
                setTheme((t) => (t === "light" ? "dark" : "light"));
              }}
              className="px-3 py-1.5 rounded-lg bg-white/15 text-white hover:bg-white/25"
              title="Téma váltás"
            >
              {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
            </button>
            <button
              onClick={() => {
                playClick();
                setSettingsOpen((o) => !o);
              }}
              className="px-3 py-1.5 rounded-lg bg-white/15 text-white hover:bg-white/25"
              title="Beállítások"
            >
              ⚙️
            </button>
            <button
              onClick={() => {
                playClick();
                setFocusOpen(true);
                setFocusSecondsLeft(focusMinutes * 60);
                setFocusRunning(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-500/80 text-white hover:bg-emerald-500"
              title="Fókusz mód"
            >
              🧘 Focus
            </button>
          </div>
        </div>
      </div>

      {/* Main card */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 pb-24 pt-6">
        <motion.div
  variants={cardVariants}
  initial="hidden"
  animate="show"
  className={`mx-auto max-w-5xl p-6 sm:p-8 md:p-10 rounded-3xl ring-1 ${accents.ring} border border-white/20`}
  style={{
    color: ink,
    background: theme === "dark"
      ? "rgba(25,25,30,0.55)"
      : "rgba(255,255,255,0.35)",
    boxShadow: theme === "dark"
      ? "0 12px 50px rgba(0,0,0,0.45)"
      : "0 10px 40px rgba(255,255,255,0.25)",
    backdropFilter: "blur(30px) saturate(140%)",
    WebkitBackdropFilter: "blur(30px) saturate(140%)",
    transition: "background 0.3s ease, box-shadow 0.3s ease"
  }}
>
          <h1 className="text-4xl md:text-5xl font-semibold mb-1 text-center text-sm tracking-tight">Good Morning 🌞</h1>
          <p className="text-center text-sm md:text-base ">
            {city} • {time}
          </p>
          {weather && (
            <p className="text-center text-xs md:text-sm  mt-1 opacity-90">
              🌤️ {weather.temperature}°C — Szél: {weather.windspeed} km/h
            </p>
          )}

          {/* Quote */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.15 } }}
            className="mt-5 text-base md:text-lg italic text-center"
          >
            “{quote}”
          </motion.div>

          {/* Mood chips */}
          <div className="flex justify-center gap-2 mt-5 flex-wrap">
            {MOODS.map((m) => (
              <button
                key={m}
                onClick={() => {
                  playClick();
                  setMood(m);
                }}
                className={`px-3 py-1.5 rounded-full text-xs md:text-sm font-medium transition shadow-sm ${
                  mood === m ? "bg-white text-black" : "bg-white/30 hover:bg-white/50 text-black border border-white/30"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* DAILY SUMMARY (yesterday) */}
          {widgets.summary && ySummary && (
            <div className="mt-6">
              <motion.div variants={cardVariants} initial="hidden" animate="show" className={cardClass}>
                <h3 className="font-semibold mb-2 text-sm tracking-wide">🗒️ Tegnapi összegzés</h3>
                <div className="text-sm opacity-90">
                  <div><strong>Dátum:</strong> {ySummary.date}</div>
                  <div><strong>Hangulat:</strong> {ySummary.mood || "—"}</div>
                  <div><strong>Kész teendők:</strong> {ySummary.doneCount}</div>
                  <div><strong>Célok száma:</strong> {ySummary.goalsCount}</div>
                  {ySummary.note && <div className="mt-1"><strong>Reflexió:</strong> {ySummary.note}</div>}
                </div>
              </motion.div>
            </div>
          )}

          {/* ROW 1 */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* TODOS */}
            {widgets.todos && (
  <motion.div
    variants={cardVariants}
    initial="hidden"
    animate="show"
    className={`${cardClass} md:col-span-2`}
  >
    <h3 className="font-semibold mb-3 text-sm tracking-wide">📋 Teendők</h3>

    {/* Új teendő bevitel */}
    <div className="flex gap-2 mb-3">
      <input
        type="text"
        value={taskInput}
        onChange={(e) => setTaskInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && addTask()}
        placeholder="Új teendő…"
        className="flex-1 px-3 py-2 rounded-lg border border-white/30
      text-sm transition-all duration-200
      bg-white/25 text-black placeholder-black/60
      dark:bg-white/10 dark:text-white dark:placeholder-white/70
      focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
      />
      <button
        onClick={addTask}
        className="px-3 py-2 rounded-lg text-sm hover:brightness-110  font-medium shadow-sm transition
      bg-[var(--accent)] text-black hover:brightness-110
      dark:text-white dark:bg-[var(--accent)]/90"
        style={{ background: accent, color: "#111" }}
        title="Hozzáadás"
      >
        ➕
      </button>
    </div>

    {/* Teendők listája */}
    <ul className="space-y-2 text-sm">
      {tasks.map((t, i) => (
        <li
          key={i}
          className="flex items-center justify-between bg-white/10 rounded-xl px-3 py-2 border border-white/20"
        >
          <label className="flex items-center gap-2 cursor-pointer flex-1">
            <input
              type="checkbox"
              checked={!!t.done}
              onChange={() => toggleTask(i)}
              className="accent-white"
              title="Kész"
            />
            <span
              className={`truncate ${t.done ? "line-through opacity-60" : ""}`}
            >
              {t.text}
            </span>
          </label>
          {t.done && (
            <button
              onClick={() => delTask(i)}
              className="opacity-80 hover:opacity-100 text-xs"
              title="Törlés"
            >
              ✖
            </button>
          )}
        </li>
      ))}
    </ul>
  </motion.div>
)}


            {/* MOOD CHART */}
            {widgets.moodChart && (
  <motion.div variants={cardVariants} initial="hidden" animate="show" className={cardClass}>
    <h3 className="font-semibold mb-3 text-sm tracking-wide">💭 Random napi kérdés</h3>
    <div className="text-sm mb-2 opacity-90">
      <strong>Kérdés:</strong> {QUESTIONS[questionIndex]}
    </div>
    <textarea
      rows={4}
      value={dailyAnswer}
      onChange={(e) => setDailyAnswer(e.target.value)}
      placeholder="Írd le a válaszod…"
      className="w-full bg-white/20 px-3 py-2 rounded-xl text-sm text-black placeholder-black/50 dark:text-white dark:placeholder-white/70 focus:outline-none border border-white/25"
    />
    <div className="mt-2 flex items-center gap-2">
      <button
        onClick={() => setQuestionIndex((i) => (i + 1) % QUESTIONS.length)}
        className="px-3 py-2 rounded-lg text-sm bg-white/10 hover:bg-white/20 border border-white/25"
      >
        Új kérdés 🔁
      </button>
      <button
        onClick={saveDailyAnswer}
        className="px-3 py-2 rounded-lg text-sm bg-emerald-500/90 hover:bg-emerald-500 text-white"
      >
        Mentés 💾
      </button>
    </div>
  </motion.div>
)}

          </div>

          {/* ROW 2 */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* GOALS */}
            {widgets.goals && (
              <motion.div variants={cardVariants} initial="hidden" animate="show" className={cardClass}>
                <h3 className="font-semibold mb-3 text-sm tracking-wide">🎯 Mai célok</h3>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={goalInput}
                    onChange={(e) => setGoalInput(e.target.value)}
                    placeholder="Írj be egy célt…"
                    className="flex-1 px-3 py-2 rounded-lg border border-white/30
      text-sm transition-all duration-200
      bg-white/25 text-black placeholder-black/60
      dark:bg-white/10 dark:text-white dark:placeholder-white/70
      focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                  <button onClick={addGoal} className="px-3 py-2 rounded-lg text-sm bg-white/20 hover:bg-white/30 border border-white/25 font-medium shadow-sm transition
      bg-[var(--accent)] text-black hover:brightness-110
      dark:text-white dark:bg-[var(--accent)]/90">➕</button>
                </div>
                <ul className="space-y-2 text-sm">
                  {goals.map((g, i) => (
                    <li key={`${g}-${i}`} className="flex justify-between items-center bg-white/10 rounded-xl px-3 py-2 border border-white/20">
                      {g}
                      <button onClick={() => removeGoal(i)} className="opacity-80 hover:opacity-100">✖</button>
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] opacity-70 mt-2">Automatikus reset naponta ({goalsDate}).</p>
              </motion.div>
            )}

            {/* NOTES */}
            {widgets.notes && (
              <motion.div variants={cardVariants} initial="hidden" animate="show" className={cardClass}>
                <h3 className="font-semibold mb-3 text-sm tracking-wide">📝 Jegyzetek</h3>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ötletek, gondolatok, vázlatok…"
                  rows={7}
                  className="w-full bg-white/20 px-3 py-2 rounded-xl text-sm text-black placeholder-white/70 focus:outline-none border border-white/25"
                />
              </motion.div>
            )}
          </div>

          {/* ROW 3 */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* WEEKLY OVERVIEW */}
            {widgets.weekly && (
              <motion.div variants={cardVariants} initial="hidden" animate="show" className={cardClass}>
                <h3 className="font-semibold mb-4 text-sm tracking-wide">📅 Heti összegző</h3>
                <WeeklyMiniCalendar moodLog={moodLog} colorPicker={moodToColor} />
                <p className="text-[11px] opacity-70 mt-3">
                  Tipp: a színes pöttyök a választott hangulatokat jelzik az adott napon.
                </p>
              </motion.div>
            )}

            {/* REMINDERS / TIMERS */}
            {widgets.reminders && (
              <motion.div variants={cardVariants} initial="hidden" animate="show" className={cardClass}>
                <h3 className="font-semibold mb-3 text-sm tracking-wide">⏰ Emlékeztetők / Időzítők</h3>
                <div className="flex flex-col sm:flex-row gap-2 mb-3">
                  <input
                    type="text"
                    value={remTitle}
                    onChange={(e) => setRemTitle(e.target.value)}
                    placeholder="Mi legyen a cím?"
                    className="flex-1 px-3 py-2 rounded-lg bg-white/25 border border-white/30 text-black placeholder-white/70 focus:outline-none text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    value={remMinutes}
                    onChange={(e) => setRemMinutes(e.target.value)}
                    placeholder="Perc"
                    className="w-24 px-3 py-2 rounded-lg bg-white/25 border border-white/30 text-black placeholder-white/70 focus:outline-none text-sm"
                  />
                  <button onClick={addReminder} className="px-3 py-2 rounded-lg text-sm bg-white/20 hover:bg-white/30 border border-white/25">➕ Indít</button>
                </div>
                <ul className="space-y-2 text-sm">
                  {reminders.map((r) => (
                    <li key={r.id} className={`flex justify-between items-center rounded-xl px-3 py-2 border ${r.done ? "bg-emerald-500/20 border-emerald-400/30" : "bg-white/10 border-white/20"}`}>
                      <div className="flex items-center gap-2">
                        <span className="text-xs opacity-80">⏳</span>
                        <span className={`${r.done ? "line-through opacity-70" : ""}`}>{r.title}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="tabular-nums">{r.done ? "Kész!" : remainingStr(r.target)}</span>
                        <button onClick={() => removeReminder(r.id)} className="opacity-80 hover:opacity-100">✖</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </div>

          {/* REFLECTION */}
          {widgets.reflection && (
            <motion.div variants={cardVariants} initial="hidden" animate="show" className={`${cardClass} mt-6`}>
              <h3 className="font-semibold mb-2 text-sm tracking-wide">💭 Napi reflexió</h3>
              <div className="flex gap-2">
                <input
                  value={reflectionInput}
                  onChange={(e) => setReflectionInput(e.target.value)}
                  placeholder="Miért érezted így ma? (rövid jegyzet)"
                  className="flex-1 px-3 py-2 rounded-lg bg-white/25 border border-white/30 text-black placeholder-white/70 focus:outline-none text-sm"
                />
                <button onClick={saveReflection} className="px-3 py-2 rounded-lg text-sm bg-white/20 hover:bg-white/30 border border-white/25">Mentés</button>
              </div>
              {reflections[todayKey()] && <p className="text-xs opacity-80 mt-2">Mentve: {reflections[todayKey()]}</p>}
            </motion.div>
          )}

          {/* 🎧 Ambient Player */}
          <div className="mt-8 flex justify-center">
            <div className="flex items-center gap-4 px-5 py-3 rounded-2xl bg-white/10 border border-white/25 backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
              <button
                onClick={togglePlay}
                className="h-9 w-9 grid place-items-center rounded-full bg-black/40 hover:bg-black/60 transition"
                title={ambientPaused ? "Lejátszás" : "Szünet"}
              >
                {ambientPaused ? "▶️" : "⏸"}
              </button>

              <select
                className="bg-black/30 hover:bg-black/40 transition rounded-lg px-3 py-1.5 text-xs border border-white/25"
                value={ambientMode}
                onChange={(e) => {
                  playClick();
                  setAmbientMode(e.target.value);
                }}
                title="Ambient forrás"
              >
                <option value="auto">Auto (hangulat alapján)</option>
                <option value="rain">🌧️ Eső</option>
                <option value="typing">⌨️ Írás</option>
                <option value="lofi">🎧 Lo-Fi</option>
                <option value="piano">🎹 Piano</option>
              </select>

              <div className="flex items-center gap-2">
                <span className="text-xs opacity-80">🔊</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-28 accent-white"
                  title="Hangerő"
                />
              </div>
            </div>
          </div>
        </motion.div>
<InstallButton />
        <p className="text-center text-black/70 text-xs mt-6">Pixelnation — a napod stílusosan indul ☕</p>
      </div>

      {/* Settings Panel */}
      <SettingsPanel
        open={settingsOpen}
        onClose={() => {
          playClick();
          setSettingsOpen(false);
        }}
        theme={theme}
        setTheme={setTheme}
        palette={palette}
        setPalette={setPalette}
        accent={accent}
        setAccent={setAccent}
        bgMode={bgMode}
        setBgMode={setBgMode}
        bgUrl={bgUrl}
        setBgUrl={setBgUrl}
        galleryPick={galleryPick}
        setGalleryPick={setGalleryPick}
        widgets={widgets}
        setWidgets={setWidgets}
        onChangeLocation={async (name) => {
          try {
            const r = await fetch(
              `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=hu`
            );
            const j = await r.json();
            const first = j?.results?.[0];
            if (first) {
              const lat = first.latitude;
              const lon = first.longitude;
              setCoords({ lat, lon });
              localStorage.setItem("coords", JSON.stringify({ lat, lon }));
              setCity(first.name);
              localStorage.setItem("city", first.name);
            }
          } catch {}
        }}
      />

      {/* Focus Overlay */}
      <FocusOverlay
        open={focusOpen}
        onClose={() => {
          setFocusOpen(false);
          setFocusRunning(false);
        }}
        minutes={focusMinutes}
        setMinutes={(m) => {
          setFocusMinutes(m);
          localStorage.setItem("focusMinutes", String(m));
        }}
        cycles={focusCycles}
        setCycles={(c) => {
          setFocusCycles(c);
          localStorage.setItem("focusCycles", String(c));
        }}
        secondsLeft={focusSecondsLeft}
        setSecondsLeft={setFocusSecondsLeft}
        running={focusRunning}
        setRunning={setFocusRunning}
      />
    </div>
  );
}

/* ===== Charts & Widgets ===== */

function MoodChart({ data, colorPicker }) {
  const width = 300;
  const height = 90;
  const barW = Math.floor(width / data.length) - 10;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="bg-white/10 rounded-xl w-full">
      {data.map((d, i) => {
        const color = d.mood ? colorPicker(d.mood) : "rgba(255,255,255,0.35)";
        const h = d.mood ? 68 : 18;
        const x = i * (barW + 10) + 14;
        const y = height - h - 12;
        return (
          <g key={d.key}>
            <rect x={x} y={y} width={barW} height={h} rx="6" fill={color} />
            <text x={x + barW / 2} y={height - 3} fontSize="9" textAnchor="middle" fill="#fff">
              {d.key.slice(5)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function WeeklyMiniCalendar({ moodLog, colorPicker }) {
  const days = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const key = d.toISOString().slice(0, 10);
    return { key, label: d.toLocaleDateString([], { weekday: "short" }) };
  });
  return (
    <div className="grid grid-cols-7 gap-2">
      {days.map((d) => {
        const mood = moodLog[d.key];
        const color = mood ? colorPicker(mood) : "rgba(255,255,255,0.35)";
        return (
          <div
            key={d.key}
            className="flex flex-col items-center justify-center bg-white/10 rounded-xl border border-white/20 py-3"
            title={`${d.key}${mood ? " • " + mood : ""}`}
          >
            <div className="text-[11px] opacity-80 mb-1">{d.label}</div>
            <div className="w-3 h-3 rounded-full" style={{ background: color }} />
          </div>
        );
      })}
    </div>
  );
}

/* ===== Settings & Focus Overlay ===== */

function SettingsPanel({
  open,
  onClose,
  theme,
  setTheme,
  palette,
  setPalette,
  accent,
  setAccent,
  bgMode,
  setBgMode,
  bgUrl,
  setBgUrl,
  galleryPick,
  setGalleryPick,
  widgets,
  setWidgets,
  onChangeLocation,
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center px-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-xl rounded-2xl bg-white/90 dark:bg-neutral-900/90 text-neutral-900 dark:text-neutral-100 border border-white/30 shadow-2xl p-6">
        <h3 className="text-base font-semibold mb-4">Beállítások</h3>
        <div className="space-y-5 text-sm">
          <div className="flex items-center justify-between">
            <span>Téma</span>
            <div className="flex gap-2">
              <button className={`px-3 py-1.5 rounded-lg border ${theme === "light" ? "bg-white text-black" : ""}`} onClick={() => setTheme("light")}>Light</button>
              <button className={`px-3 py-1.5 rounded-lg border ${theme === "dark" ? "bg-black text-white" : ""}`} onClick={() => setTheme("dark")}>Dark</button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span>Paletta</span>
            <select className="px-2 py-1.5 rounded-lg border bg-white/70 dark:bg-neutral-800" value={palette} onChange={(e) => setPalette(e.target.value)}>
              {Object.entries(PALETTES).map(([k, v]) => (
                <option key={k} value={k}>{v.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span>Akcentus szín</span>
            <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="w-12 h-8 p-0 border rounded" title="Accent color" />
          </div>

          <div>
            <div className="mb-2 font-medium">Háttér forrás</div>
            <div className="flex gap-2 mb-3">
              {["random", "gallery", "url"].map((m) => (
                <button key={m} onClick={() => setBgMode(m)} className={`px-3 py-1.5 rounded-lg border ${bgMode === m ? "bg-black text-white" : ""}`}>
                  {m}
                </button>
              ))}
            </div>

            {BG_GALLERY && bgMode === "gallery" && (
              <div className="grid grid-cols-3 gap-3">
                {BG_GALLERY.map((u) => (
                  <button key={u} onClick={() => setGalleryPick(u)} className="rounded-xl overflow-hidden border">
                    <img src={u} alt="bg" className={`h-16 w-full object-cover ${galleryPick === u ? "opacity-100" : "opacity-80 hover:opacity-100"}`} />
                  </button>
                ))}
              </div>
            )}

            {bgMode === "url" && (
              <input type="text" value={bgUrl} onChange={(e) => setBgUrl(e.target.value)} placeholder="Teljes kép URL…" className="mt-2 w-full px-3 py-2 rounded-lg border bg-white/70 dark:bg-neutral-800" />
            )}
          </div>

          {/* Widget Manager */}
          <div className="pt-2 border-t border-white/30">
            <div className="mb-2 font-medium">Widgetek</div>
            <div className="grid grid-cols-2 gap-2">
              {Object.keys(widgets).map((key) => (
                <label key={key} className="flex items-center gap-2 bg-white/60 dark:bg-neutral-800/60 px-3 py-2 rounded-lg border">
                  <input
                    type="checkbox"
                    checked={!!widgets[key]}
                    onChange={(e) => setWidgets((prev) => ({ ...prev, [key]: e.target.checked }))}
                  />
                  <span className="capitalize">{key}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Manuális város/koordináta kereső */}
          <div className="pt-2 border-t border-white/30">
            <div className="mb-2 font-medium">Város keresése</div>
            <LocationChooser onSelect={onChangeLocation} />
            <p className="text-[11px] opacity-70 mt-2">Tipp: ha a böngésző nem engedi a helymeghatározást, itt beírhatod kézzel (pl. „Szeged”).</p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border">Bezár</button>
        </div>
      </div>
    </div>
  );
}

function LocationChooser({ onSelect }) {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const search = async () => {
    if (!q.trim()) return;
    setLoading(true);
    setErr("");
    try {
      await onSelect(q.trim());
    } catch (e) {
      setErr("Nem sikerült beállítani a várost.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-2">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Pl. Debrecen"
        className="flex-1 px-3 py-2 rounded-lg bg-white/70 dark:bg-neutral-800 border border-white/40 text-sm"
      />
      <button onClick={search} className="px-3 py-2 rounded-lg bg-black text-white text-sm hover:brightness-110" disabled={loading}>
        {loading ? "…" : "Beállít"}
      </button>
      {err && <span className="text-xs text-red-500">{err}</span>}
    </div>
  );
}

function FocusOverlay({
  open,
  onClose,
  minutes,
  setMinutes,
  cycles,
  setCycles,
  secondsLeft,
  setSecondsLeft,
  running,
  setRunning,
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-lg" onClick={!running ? onClose : undefined} />
          <motion.div
            initial={{ scale: 0.96, y: 10, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ type: "spring", stiffness: 240, damping: 22 }}
            className="relative w-[min(92vw,560px)] rounded-3xl p-6 md:p-8 bg-gradient-to-b from-black/40 to-black/60 border border-white/15 text-black"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">🧘 Fókusz mód</h3>
              <button onClick={onClose} disabled={running} className={`px-3 py-1.5 rounded-lg border ${running ? "opacity-40 cursor-not-allowed" : ""}`}>
                Bezár
              </button>
            </div>

            {/* Köridő – progress gyűrű */}
            <TimerRing secondsLeft={secondsLeft} totalSeconds={minutes * 60} />

            {/* Idő kiírás */}
            <p className="text-center text-5xl font-bold tracking-wider my-4 tabular-nums">
              {formatMMSS(secondsLeft)}
            </p>

            {/* Beállítások */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <label className="flex items-center justify-between bg-white/10 px-3 py-2 rounded-xl border border-white/20">
                <span>Percek</span>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={minutes}
                  onChange={(e) => setMinutes(Math.max(1, Number(e.target.value)))}
                  className="w-20 bg-transparent text-right outline-none"
                  disabled={running}
                />
              </label>
              <label className="flex items-center justify-between bg-white/10 px-3 py-2 rounded-xl border border-white/20">
                <span>Ciklusok</span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={cycles}
                  onChange={(e) => setCycles(Math.max(1, Number(e.target.value)))}
                  className="w-20 bg-transparent text-right outline-none"
                  disabled={running}
                />
              </label>
            </div>

            {/* Vezérlők */}
            <div className="flex items-center justify-center gap-2">
              {!running ? (
                <>
                  <button
                    onClick={() => setSecondsLeft(minutes * 60)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => {
                      setSecondsLeft((s) => (s > 0 ? s : minutes * 60));
                      setRunning(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white"
                  >
                    ▶️ Start
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => setRunning(false)} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25">
                    ⏸ Pause
                  </button>
                  <button
                    onClick={() => {
                      setRunning(false);
                      setSecondsLeft(minutes * 60);
                    }}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25"
                  >
                    Reset
                  </button>
                </>
              )}
            </div>

            <p className="text-center text-xs opacity-70 mt-4">Tipp: a fókusz mód az egész felületet kitakarja, amíg fut.</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function TimerRing({ secondsLeft, totalSeconds = 1 }) {
  const size = 180;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const progress = Math.max(0, Math.min(1, secondsLeft / totalSeconds));
  const dash = c * progress;

  return (
    <svg width={size} height={size} className="block mx-auto my-2">
      <defs>
        <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#34d399" />
        </linearGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.2)" strokeWidth={stroke} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="url(#ring)"
        strokeWidth={stroke}
        fill="none"
        strokeDasharray={`${dash} ${c - dash}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

function formatMMSS(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}
