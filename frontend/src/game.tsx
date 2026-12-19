import { Portrait, equipped } from "./account";
import { useState, useEffect, type ReactNode } from "react";
import { create } from "zustand";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { api, Form, report, useSession, type Profile } from "./core";
import toast from "react-hot-toast";
import {
  Plus,
  Check,
  Flame,
  Swords,
  ScrollText,
  BookOpen,
  Dumbbell,
  HeartPulse,
  Target,
  Palette,
  Star,
  Pencil,
  Trash2,
  X,
  Coins,
  Clock3,
  ChevronRight,
  Trophy,
  Shield,
  Flag,
  Skull,
} from "lucide-react";
export type Quest = {
  id: number;
  name: string;
  frequency: string;
  priority: string;
  difficulty: string;
  deadline: string | null;
  category_id: number;
  boss_id: number | null;
  xp: number;
  gold: number;
  done: boolean;
};
type Boss = {
  id: number;
  name: string;
  description: string;
  hp: number;
  max_hp: number;
  difficulty: string;
  deadline: string;
  art: string;
};
export type Game = import("./account").StoreData &
  import("./progress").ProgressData & {
    profile: Profile;
    target: number;
    quests: Quest[];
    bosses: Boss[];
    history: { boss_id: number; name: string; date: string; damage: number }[];
    notifications: { id: number; message: string; seen: number }[];
  };
export const useGame = create<{ game?: Game; reload: () => Promise<void> }>(
  (set) => ({
    reload: async () => {
      const res = await api.get("/dashboard");
      set({ game: res.data.data });
    },
  }),
);
export async function change(url: string, data: unknown = {}, method = "post") {
  const r = await api.request({ url, data, method });
  await useGame.getState().reload();
  return r.data?.data;
}
export function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div className="track">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: (max ? (100 * value) / max : 0) + "%" }}
        transition={{ duration: 0.75 }}
      />
    </div>
  );
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [close]);
  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <motion.article
        role="dialog"
        aria-label={title}
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
      >
        <div className="between mb-6">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </motion.article>
    </div>
  );
}
const difficulties = ["Easy", "Medium", "Hard", "Legendary"];
export function Select({
  name,
  label,
  options,
  value,
}: {
  name: string;
  label: string;
  options: string[];
  value?: string;
}) {
  return (
    <label>
      {label}
      <select name={name} defaultValue={value}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
export const symbols = [BookOpen, Dumbbell, HeartPulse, Target, Palette, Star];
export const colors = [
  "#ae8bff",
  "#45c9ff",
  "#43db9d",
  "#ffad56",
  "#fa84c4",
  "#f9d158",
];
export function IconTile({ index }: { index: number }) {
  const Icon = symbols[index] || Star;
  const color = colors[index] || colors[0];
  return (
    <span className="tile" style={{ color, background: color + "1c" }}>
      <Icon size={21} />
    </span>
  );
}
type Hit = {
  damage: number;
  boss: string;
  level: number;
  xp: number;
  gold: number;
  victory: boolean;
};
export function Adventure({ page, g }: { page: string; g: Game }) {
  const cats = useSession((s) => s.session!.categories),
    p = g.profile;
  const [modal, set] = useState(""),
    [quest, edit] = useState<Quest>(),
    [bossId, choose] = useState<number>(),
    [hit, show] = useState<Hit>(),
    [busy, wait] = useState(false);
  const [query, search] = useState(""),
    [category, filter] = useState(""),
    [status, state] = useState(""),
    [frequency, schedule] = useState("");
  const close = () => set("");
  function create(q?: Quest, id?: number) {
    edit(q);
    choose(id);
    set("quest");
  }
  const daily = g.quests.filter((q) => q.frequency === "Daily"),
    done = daily.filter((q) => q.done).length;
  const active = g.bosses.find((b) => b.hp);
  const add = (
    <button className="primary" onClick={() => create()}>
      <Plus />
      New quest
    </button>
  );
  async function complete(q: Quest) {
    wait(true);
    try {
      const h: Hit = await change("/quests/" + q.id + "/complete");
      show(h);
      toast.success("+" + h.xp + " XP　 +" + h.gold + " Gold");
      if (h.victory) set("victory");
      if (h.level > p.level)
        toast.success("Level " + h.level + " reached! +1 skill point", {
          duration: 5000,
        });
    } catch (e) {
      report(e);
    } finally {
      wait(false);
    }
  }
  function list(qs: Quest[]) {
    return qs.length ? (
      [...qs]
        .sort((a, b) => Number(a.done) - Number(b.done))
        .map((q) => {
          const index = cats.findIndex((c) => c.id === q.category_id);
          return (
            <motion.div
              layout
              key={q.id}
              className={"quest " + (q.done ? "done" : "")}
            >
              <IconTile index={index} />
              <div className="grow min-w-0">
                <h4>
                  {q.name}{" "}
                  {q.priority === "High" && (
                    <Flag className="inline text-orange-400" size={13} />
                  )}
                </h4>
                <p>
                  {cats[index]?.name} ·{" "}
                  <span className={q.difficulty}>{q.difficulty}</span>
                  {q.boss_id && (
                    <>
                      {" "}
                      · <Swords className="inline" size={14} />{" "}
                      {page !== "dashboard" &&
                        g.bosses.find((b) => b.id === q.boss_id)?.name}
                    </>
                  )}
                  {page === "quests" && " · " + q.frequency}
                  {q.deadline && " · " + q.deadline}
                </p>
              </div>
              <div className="rewards">
                <b className="xp">+{q.xp} XP</b>
                <b className="gold">
                  <Coins /> {q.gold}
                </b>
              </div>
              {page === "quests" && (
                <div className="row tools">
                  <button
                    aria-label={"Edit " + q.name}
                    onClick={() => create(q)}
                  >
                    <Pencil />
                  </button>
                  <button
                    aria-label={"Delete " + q.name}
                    onClick={() => {
                      edit(q);
                      set("delete");
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              )}
              <button
                aria-label={"Complete " + q.name}
                className="check"
                disabled={busy || q.done}
                onClick={() => complete(q)}
              >
                <Check />
              </button>
            </motion.div>
          );
        })
    ) : (
      <p className="py-5">No matching quests. Add a quest to begin.</p>
    );
  }
  function battle(b: Boss) {
    return (
      <article className="battle" key={b.id}>
        <div className={"dragon " + b.art} />
        <div className="between">
          <span className="eyebrow row">
            <Skull size={17} /> {b.hp ? "Active boss" : "Defeated"}
          </span>
          <span className="badge">{b.difficulty}</span>
        </div>
        <div className="bossInfo">
          <h2>{b.name}</h2>
          <p className="row">
            <Clock3 size={15} />
            Due {b.deadline}
          </p>
        </div>
        <div className="between text-sm">
          <b>Boss health</b>
          <span>
            {b.hp} / {b.max_hp} HP
          </span>
        </div>
        <Bar value={b.hp} max={b.max_hp} />
        {page === "dashboard" ? (
          <Link className="secondary row" to="/battles">
            <Swords size={18} />
            Enter battle <ChevronRight size={16} />
          </Link>
        ) : (
          <>
            <p>{b.description}</p>
            <p>Victory bonus · 200 XP + 100 Gold</p>
          </>
        )}
      </article>
    );
  }
  return (
    <>
      {page === "dashboard" && (
        <>
          <section className="banner">
            <div className="row">
              <Portrait g={g} />
              <div>
                <div className="row">
                  <span className="badge">LVL {p.level}</span>
                  <b className="row">
                    <Shield size={16} />
                    {p.class} {equipped(g, "Title")}
                  </b>
                </div>
                <h2>Welcome back, {p.username}!</h2>
                <p>Every quest brings you closer to your legend.</p>
              </div>
            </div>
            <div className="progress">
              <div className="between">
                <b>Level {p.level}</b>
                <span>
                  {p.xp} / {g.target} XP
                </span>
              </div>
              <Bar value={p.xp} max={g.target} />
            </div>
          </section>
          <div className="metrics">
            {[
              [Flame, "Daily streak", p.streak + " days", "#ff924b"],
              [Coins, "Gold balance", p.gold, "#fbbf24"],
              [
                ScrollText,
                "Daily quests",
                done + " / " + daily.length,
                "#ad89ff",
              ],
              [Star, "Skill points", p.points, "#22d3ee"],
            ].map(([I, label, value, color]) => {
              const Icon = I as typeof Star;
              return (
                <article key={String(label)} className="row">
                  <span
                    className="tile"
                    style={{ background: color + "19", color: String(color) }}
                  >
                    <Icon />
                  </span>
                  <div>
                    <p>{String(label)}</p>
                    <h3>{String(value)}</h3>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="split">
            <article>
              <div className="between mb-3">
                <h3 className="row">
                  <ScrollText />
                  Daily quests
                </h3>
                {add}
              </div>
              {list(
                [...daily]
                  .sort((a, b) => Number(a.done) - Number(b.done))
                  .slice(0, 5),
              )}
              <Link className="more" to="/quests">
                View all quests <ChevronRight size={16} />
              </Link>
            </article>
            {active ? (
              battle(active)
            ) : (
              <article>
                <h3>No active boss</h3>
                <Link className="primary mt-6" to="/battles">
                  Boss battles
                </Link>
              </article>
            )}
          </div>
        </>
      )}
      {page === "quests" && (
        <article>
          <div className="between">
            <h2>Quest log</h2>
            {add}
          </div>
          <div className="filters">
            <input
              placeholder="Search quests"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            {[
              [category, filter, "All categories", cats.map((c) => c.name)],
              [status, state, "All statuses", ["Active", "Completed"]],
              [
                frequency,
                schedule,
                "All schedules",
                ["Daily", "Weekly", "Once"],
              ],
            ].map(([v, fn, title, opts]) => (
              <select
                key={String(title)}
                value={String(v)}
                onChange={(e) => (fn as typeof filter)(e.target.value)}
              >
                <option value="">{String(title)}</option>
                {(opts as string[]).map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ))}
          </div>
          {list(
            g.quests.filter(
              (q) =>
                q.name.toLowerCase().includes(query.toLowerCase()) &&
                (!category ||
                  cats.find((c) => c.id === q.category_id)?.name ===
                    category) &&
                (!status || q.done === (status === "Completed")) &&
                (!frequency || frequency === q.frequency),
            ),
          )}
        </article>
      )}
      {page === "battles" && (
        <>
          <div className="between">
            <p>Each point of quest XP deals one damage.</p>
            <button className="primary" onClick={() => set("boss")}>
              <Plus />
              New boss
            </button>
          </div>
          {!g.bosses.length && (
            <article className="banner">
              <h2>Turn a goal into a boss</h2>
              <p>Create a boss, then link your quests.</p>
            </article>
          )}
          {g.bosses.map((b) => (
            <div className="split" key={b.id}>
              {battle(b)}
              <article>
                <div className="between mb-3">
                  <h3>Battle quests</h3>
                  {!!b.hp && (
                    <button onClick={() => create(undefined, b.id)}>
                      <Plus />
                      Add
                    </button>
                  )}
                </div>
                {list(g.quests.filter((q) => q.boss_id === b.id))}
                <h4 className="my-5">Battle history</h4>
                {g.history
                  .filter((h) => h.boss_id === b.id)
                  .map((h, i) => (
                    <p key={i} className="between">
                      <span>
                        {h.date} · {h.name}
                      </span>
                      <b className="Hard">−{h.damage} HP</b>
                    </p>
                  ))}
              </article>
            </div>
          ))}
        </>
      )}
      {hit?.damage && !hit.victory ? (
        <motion.div
          key={hit.boss + hit.damage + g.profile.xp}
          className="damage"
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 0, y: -100 }}
          transition={{ duration: 2, delay: 0.6 }}
        >
          {hit.boss} −{hit.damage} HP
        </motion.div>
      ) : null}
      {modal === "victory" && hit && (
        <Modal title="Victory!" close={close}>
          <div className="victory">
            <motion.div
              initial={{ scale: 0, rotate: -150 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring" }}
            >
              <Trophy size={86} />
            </motion.div>
            <h2>{hit.boss} defeated</h2>
            <p>Final strike · −{hit.damage} HP</p>
            <h3>
              +{hit.xp} XP　 +{hit.gold} Gold
            </h3>
            <button className="primary" onClick={close}>
              Continue
            </button>
          </div>
        </Modal>
      )}
      {modal === "quest" && (
        <Modal title={quest ? "Edit quest" : "New quest"} close={close}>
          <Form
            label={quest ? "Save changes" : "Create quest"}
            submit={async (d) => {
              await change(
                "/quests" + (quest ? "/" + quest.id : ""),
                Object.fromEntries(d),
                quest ? "put" : "post",
              );
              close();
              toast.success("Quest saved");
            }}
          >
            <label>
              Quest name
              <input
                required
                name="name"
                maxLength={100}
                defaultValue={quest?.name}
              />
            </label>
            <div className="pair">
              <label>
                Category
                <select name="category_id" defaultValue={quest?.category_id}>
                  {cats.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <Select
                name="difficulty"
                label="Difficulty"
                options={difficulties}
                value={quest?.difficulty}
              />
              <Select
                name="frequency"
                label="Schedule"
                options={["Daily", "Weekly", "Once"]}
                value={quest?.frequency}
              />
              <Select
                name="priority"
                label="Priority"
                options={["Normal", "High"]}
                value={quest?.priority}
              />
            </div>
            <label>
              Deadline
              <input
                type="date"
                name="deadline"
                defaultValue={quest?.deadline ?? ""}
              />
            </label>
            <label>
              Linked boss
              <select
                name="boss_id"
                defaultValue={quest?.boss_id ?? bossId ?? ""}
              >
                <option value="">None</option>
                {g.bosses
                  .filter((b) => b.hp || quest?.boss_id === b.id)
                  .map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
              </select>
            </label>
          </Form>
        </Modal>
      )}
      {modal === "delete" && (
        <Modal title="Delete quest?" close={close}>
          <Form
            label="Delete"
            submit={async () => {
              await change("/quests/" + quest!.id, {}, "delete");
              close();
            }}
          >
            <p>{quest?.name} will be removed. Earned rewards stay.</p>
          </Form>
        </Modal>
      )}
      {modal === "boss" && (
        <Modal title="Summon a boss" close={close}>
          <Form
            label="Create boss"
            submit={async (d) => {
              await change("/bosses", Object.fromEntries(d));
              close();
            }}
          >
            <label>
              Name
              <input name="name" required maxLength={70} />
            </label>
            <label>
              Description
              <textarea name="description" required maxLength={500} />
            </label>
            <div className="pair">
              <Select
                name="art"
                label="Dragon"
                options={["Ember", "Frost", "Void"]}
              />
              <Select
                name="difficulty"
                label="Difficulty"
                options={difficulties}
              />
            </div>
            <label>
              Health
              <input
                name="max_hp"
                type="number"
                required
                min={25}
                max={100000}
                defaultValue={500}
              />
            </label>
            <label>
              Deadline
              <input name="deadline" type="date" required />
            </label>
          </Form>
        </Modal>
      )}
    </>
  );
}
