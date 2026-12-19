import { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import {
  LayoutDashboard,
  ScrollText,
  Swords,
  Network,
  Trophy,
  Store,
  Backpack,
  ChartNoAxesCombined,
  UserRound,
  Settings,
  LogOut,
  PanelLeft,
  Bell,
  ChevronDown,
  Coins,
  Zap,
  ArrowRight,
  Menu,
} from "lucide-react";
import { motion } from "framer-motion";
import { Toaster } from "react-hot-toast";
import "@fontsource-variable/outfit";
import "@fontsource-variable/inter";
import "./style.css";
import "./game.css";
import Account, { equipped } from "./account";
import { Adventure, useGame } from "./game";
import { api, Avatar, Character, Form, report, useSession } from "./core";
const Progress = lazy(() =>
  import("./progress").then((m) => ({ default: m.Progress })),
);
const paths = [
  "dashboard",
  "quests",
  "battles",
  "skills",
  "achievements",
  "shop",
  "inventory",
  "statistics",
  "profile",
  "settings",
];
const english = [
  "Dashboard",
  "Quests",
  "Boss Battles",
  "Skill Tree",
  "Achievements",
  "Shop",
  "Inventory",
  "Statistics",
  "Profile",
  "Settings",
];
const icons = [
  LayoutDashboard,
  ScrollText,
  Swords,
  Network,
  Trophy,
  Store,
  Backpack,
  ChartNoAxesCombined,
  UserRound,
  Settings,
];
function Brand() {
  return (
    <Link className="brand" to="/">
      <img src="/logo.svg" width="38" />
      <span>
        Life<b>Quest</b>
      </span>
    </Link>
  );
}
function AuthLayout({ page }: { page: string }) {
  const { session, refresh } = useSession();
  const login = page === "login";
  const demo = async () => {
    try {
      await api.post("/login", {
        email: "demo@lifequest.test",
        password: "DemoQuest2026!",
      });
      await refresh();
    } catch (e) {
      report(e);
    }
  };
  if (page === "home")
    return (
      <div className="landing">
        <nav className="between">
          <Brand />
          <div className="row">
            <Link to="/login">Log in</Link>
            <Link className="primary" to="/register">
              Get started <ArrowRight size={17} />
            </Link>
          </div>
        </nav>
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="hero"
        >
          <strong>✦　 REAL LIFE RPG</strong>
          <h1>
            Your Life.
            <br />
            Your Quest.
            <br />
            <em>Your Legend.</em>
          </h1>
          <p>
            Turn daily habits into quests, build real skills and take down the
            bosses standing between you and your goals.
          </p>
          <div className="row flex-wrap">
            <Link className="primary" to="/register">
              Start your quest <ArrowRight size={18} />
            </Link>
            {session?.demo && (
              <button className="secondary" onClick={demo}>
                Try the demo
              </button>
            )}
          </div>
        </motion.section>
        <section>
          <h2>Build your character</h2>
          <div className="cards">
            {["Warrior", "Mage", "Assassin", "Scholar"].map((name, i) => (
              <article key={name}>
                <div className="row">
                  <Avatar id={[2, 1, 0, 3][i]} size={65} />
                  <h3>{name}</h3>
                </div>
                <p>
                  {
                    [
                      "Track workouts and build strength.",
                      "Explore five branches of the skill tree.",
                      "Break a big goal into battle quests.",
                      "Review your progress with activity charts.",
                    ][i]
                  }
                </p>
              </article>
            ))}
          </div>
        </section>
        <section>
          <h2>How it works</h2>
          <div className="cards">
            {["Create a quest", "Battle your goals", "Grow your character"].map(
              (n, i) => (
                <article key={n}>
                  <strong>0{i + 1}</strong>
                  <h3>{n}</h3>
                  <p>
                    {
                      [
                        "Choose a real task, difficulty and cadence.",
                        "Link tasks to a boss and chip away at its health.",
                        "Spend earned gold and unlock skills as you level up.",
                      ][i]
                    }
                  </p>
                </article>
              ),
            )}
          </div>
        </section>
        <section>
          <h2>Inside LifeQuest</h2>
          <p className="my-5">Plan your day and track each hit on your boss.</p>
          <img
            loading="lazy"
            className="rounded-2xl border border-white/10"
            src="/preview.png"
            alt="Demo dashboard with active quests and the Exam Dragon"
          />
        </section>
        <footer>
          <Brand /> EST Fès · LifeQuest
        </footer>
      </div>
    );
  return (
    <div className="auth">
      <article>
        <Brand />
        <h2>
          {page === "onboarding"
            ? "Create your character"
            : login
              ? "Welcome back"
              : "Join LifeQuest"}
        </h2>
        {page === "onboarding" ? (
          <Character />
        ) : (
          <>
            <Form
              label={login ? "Log in" : "Create account"}
              submit={async (d) => {
                await api.post("/" + page, Object.fromEntries(d));
                await refresh();
              }}
            >
              <label>
                Email
                <input type="email" required name="email" />
              </label>
              <label>
                Password
                <input type="password" required minLength={8} name="password" />
              </label>
            </Form>
            <Link to={login ? "/register" : "/login"}>
              {login ? "Create an account" : "Already registered? Log in"}
            </Link>
          </>
        )}
      </article>
    </div>
  );
}
function DashboardLayout() {
  const { session, refresh } = useSession(),
    { game, reload } = useGame(),
    p = game?.profile ?? session!.user!.profile!;
  useEffect(() => {
    reload().catch(report);
    return () => useGame.setState({ game: undefined });
  }, []);
  const names =
    p.language === "fr"
      ? [
          "Tableau de bord",
          "Quêtes",
          "Combats",
          "Talents",
          "Succès",
          "Boutique",
          "Inventaire",
          "Statistiques",
          "Profil",
          "Paramètres",
        ]
      : english;
  const path = useLocation().pathname.slice(1),
    i = paths.indexOf(path);
  const [small, toggle] = useState(false),
    [menu, open] = useState("");
  useEffect(() => open(""), [path]);
  async function logout() {
    try {
      await api.post("/logout");
      await refresh();
    } catch (e) {
      report(e);
    }
  }
  if (i < 0) return <Navigate to="/dashboard" replace />;
  return (
    <div
      className={
        "shell " +
        (small ? "small " : "") +
        (menu === "nav" ? "show " : "") +
        p.theme +
        (game && equipped(game, "Theme") ? " Aurora" : "")
      }
    >
      {menu && (
        <button
          aria-label="Close menu"
          className="veil"
          onClick={() => open("")}
        />
      )}
      <aside>
        <Brand />
        {paths.map((s, j) => {
          const Icon = icons[j];
          return (
            <div key={s}>
              {[0, 5, 8].includes(j) && (
                <small>
                  {j === 0 ? "Adventure" : j === 5 ? "Resources" : "Account"}
                </small>
              )}
              <NavLink title={names[j]} to={"/" + s} onClick={() => open("")}>
                <Icon />
                <span>{names[j]}</span>
              </NavLink>
            </div>
          );
        })}
        <button title="Log out" onClick={logout}>
          <LogOut />
          <span>{p.language === "fr" ? "Déconnexion" : "Logout"}</span>
        </button>
      </aside>
      <main>
        <header className="between">
          <div className="row">
            <button
              className="desktop"
              aria-label="Collapse sidebar"
              onClick={() => toggle(!small)}
            >
              <PanelLeft />
            </button>
            <button
              className="mobile"
              aria-label="Navigation"
              onClick={() => open("nav")}
            >
              <Menu />
            </button>
            <h3>{names[i]}</h3>
          </div>
          <div className="row">
            <b className="xp">
              <Zap />
              {p.xp} XP
            </b>
            <b className="gold">
              <Coins />
              {p.gold}
            </b>
            <button aria-label="Notifications" onClick={() => open("alerts")}>
              <Bell />
            </button>
            <button className="row" onClick={() => open("me")}>
              <Avatar id={p.avatar} />
              <span className="desktop">{p.username}</span>
              <ChevronDown size={16} />
            </button>
          </div>
        </header>
        {menu === "me" && (
          <article className="drop">
            <Link to="/profile">Profile</Link>
            <Link to="/settings">Settings</Link>
            <button onClick={logout}>Log out</button>
          </article>
        )}
        {menu === "alerts" && (
          <article className="drop">
            <h3>Notifications</h3>
            {game?.notifications.length ? (
              game.notifications.map((n) => <p key={n.id}>{n.message}</p>)
            ) : (
              <p>No notifications yet</p>
            )}
          </article>
        )}
        <motion.div
          key={path}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="content"
        >
          {game ? (
            <>
              <Adventure page={path} g={game} />
              <Account page={path} g={game} />
              <Suspense fallback={<div className="skeleton" />}>
                <Progress page={path} g={game} />
              </Suspense>
            </>
          ) : (
            <div className="skeleton" />
          )}
        </motion.div>
        <nav className="bottom">
          {paths.slice(0, 4).map((s, j) => {
            const Icon = icons[j];
            return (
              <NavLink key={s} to={"/" + s}>
                <Icon />
                {names[j]}
              </NavLink>
            );
          })}
        </nav>
      </main>
    </div>
  );
}
function App() {
  const { session, refresh } = useSession();
  const [error, set] = useState(false);
  useEffect(() => {
    refresh().catch(() => set(true));
  }, []);
  if (!session)
    return error ? (
      <div className="auth">
        <button className="primary" onClick={() => location.reload()}>
          API unavailable · Retry
        </button>
      </div>
    ) : (
      <div className="skeleton" />
    );
  if (session.user)
    return session.user.profile ? (
      <DashboardLayout />
    ) : (
      <AuthLayout page="onboarding" />
    );
  return (
    <Routes>
      <Route path="/" element={<AuthLayout page="home" />} />
      {["login", "register"].map((page) => (
        <Route
          key={page}
          path={"/" + page}
          element={<AuthLayout page={page} />}
        />
      ))}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js").catch(console.error);
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
    <Toaster
      toastOptions={{ style: { background: "#24263c", color: "white" } }}
    />
  </BrowserRouter>,
);
