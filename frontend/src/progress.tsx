import { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar as Column,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  AreaChart,
  Area,
} from "recharts";
import {
  Award,
  Flame,
  Crown,
  LockKeyhole,
  Medal,
  Trophy,
  Star,
  Check,
  Network,
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { colors, change, Modal, Bar, type Game } from "./game";
import { Form } from "./core";
type Skill = {
  id: number;
  name: string;
  tier: number;
  branch: string;
  description: string;
  count: number;
  needed: number;
  ready: boolean;
  unlocked: boolean;
  requires: string | null;
};
export type ProgressData = {
  statistics: {
    days: { day: string; xp: number; quests: number }[];
    categories: { name: string; completions_count: number }[];
    completed: number;
    wins: number;
    xp: number;
  };
  achievements: {
    id: number;
    name: string;
    earned: string | null;
    description: string;
    rarity: string;
  }[];
  skills: Skill[];
};
export function Progress({ page, g }: { page: string; g: Game }) {
  const [node, select] = useState<Skill>();
  const stats = g.statistics,
    p = g.profile,
    branches = [...new Set(g.skills.map((s) => s.branch))];
  const tooltip = (
    <Tooltip
      contentStyle={{
        background: "#10121f",
        border: "1px solid #40425b",
        borderRadius: 10,
      }}
      cursor={{ fill: "#ffffff08" }}
    />
  );
  const weekly = (
    <article>
      <h3>Weekly activity</h3>
      <p>Quests completed · Last 7 days</p>
      <ResponsiveContainer width="100%" height={205}>
        <BarChart data={stats.days.slice(-7)} margin={{ top: 20 }}>
          <CartesianGrid stroke="#ffffff10" vertical={false} />
          <XAxis
            dataKey="day"
            tickFormatter={(d) =>
              new Date(d + "T12:00").toLocaleDateString(p.language, {
                weekday: "short",
              })
            }
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            allowDecimals={false}
            width={25}
            axisLine={false}
            tickLine={false}
          />
          {tooltip}
          <Column
            isAnimationActive={false}
            dataKey="quests"
            fill="#9465fa"
            radius={[6, 6, 0, 0]}
            maxBarSize={34}
          />
        </BarChart>
      </ResponsiveContainer>
    </article>
  );
  function awards(short = false) {
    const list = short
      ? g.achievements.filter((a) => a.earned).slice(0, 3)
      : g.achievements;
    return (
      <div className={short ? "grid gap-4 mt-6" : "cards"}>
        {!list.length && <p>Finish a quest for your first award.</p>}
        {list.map((a) => {
          const Icon = [Medal, Trophy, Flame, Crown, Award, Star][
              (a.id - 1) % 6
            ],
            color = (
              {
                Common: "#43db9d",
                Rare: "#56bcff",
                Epic: "#b08aff",
                Legendary: "#ffbf38",
              } as Record<string, string>
            )[a.rarity];
          return (
            <div
              className={"row " + (short ? "" : "panel")}
              key={a.id}
              style={{ opacity: a.earned ? 1 : 0.6 }}
            >
              <span
                className="tile"
                style={{ color, background: color + "20" }}
              >
                <Icon />
              </span>
              <div className="grow">
                <h4>{a.name}</h4>
                <p>
                  {!short && a.description + " · "}
                  <span style={{ color }}>{a.rarity}</span>
                </p>
              </div>
              {!a.earned ? (
                <LockKeyhole size={16} />
              ) : (
                !short && <small>{a.earned.slice(0, 10)}</small>
              )}
            </div>
          );
        })}
      </div>
    );
  }
  if (page === "dashboard")
    return (
      <div className="split">
        {weekly}
        <article>
          <div className="between">
            <h3>Recent achievements</h3>
            <Link to="/achievements">
              <strong>View all</strong>
            </Link>
          </div>
          {awards(true)}
        </article>
      </div>
    );
  if (page === "achievements" || page === "profile")
    return (
      <section>
        <h3>
          Achievements · {g.achievements.filter((a) => a.earned).length} /{" "}
          {g.achievements.length}
        </h3>
        {awards()}
      </section>
    );
  if (page === "skills")
    return (
      <>
        <div className="between">
          <h2>Skill tree</h2>
          <strong>{p.points} skill points</strong>
        </div>
        <p>
          Complete quests in each branch. Spend one level-up point per skill,
          from left to right.
        </p>
        <article>
          {branches.map((b, i) => (
            <section key={b} className="py-5 border-b border-white/10">
              <h4 style={{ color: colors[i] }}>{b}</h4>
              <div className="flex justify-around mt-3">
                {g.skills
                  .filter((s) => s.branch === b)
                  .map((s) => (
                    <div
                      key={s.id}
                      className="relative w-1/3 grid justify-items-center text-center gap-2"
                    >
                      {s.tier > 1 && (
                        <motion.div
                          className="pointer-events-none absolute top-7 h-1 w-full right-1/2 origin-left"
                          style={{
                            background: s.ready ? colors[i] : "#36374f",
                          }}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                        />
                      )}
                      <motion.button
                        key={String(s.unlocked)}
                        initial={{ scale: 0.6 }}
                        animate={{ scale: 1 }}
                        whileHover={{ scale: 1.1 }}
                        className="relative z-1 rounded-full border-2 justify-center w-14 h-14"
                        style={{
                          background: s.unlocked ? colors[i] : "#181a30",
                          borderColor: s.ready ? colors[i] : "#484a65",
                          boxShadow: s.unlocked
                            ? "0 0 20px " + colors[i] + "55"
                            : "",
                        }}
                        aria-label={s.name}
                        onClick={() => select(s)}
                      >
                        {s.unlocked ? (
                          <Check color="#151827" />
                        ) : s.ready ? (
                          <Network />
                        ) : (
                          <LockKeyhole />
                        )}
                      </motion.button>
                      <b>{s.name}</b>
                      <p>
                        {s.unlocked ? "Unlocked" : s.count + " / " + s.needed}
                      </p>
                    </div>
                  ))}
              </div>
            </section>
          ))}
        </article>
        {node && (
          <Modal title={node.name} close={() => select(undefined)}>
            <p>{node.description}</p>
            {node.requires && <p>Requires {node.requires}</p>}
            {node.unlocked ? (
              "Unlocked"
            ) : node.ready && p.points ? (
              <Form
                label="Unlock · 1 point"
                submit={async () => {
                  await change("/skills/" + node.id + "/unlock");
                  select(undefined);
                  toast.success(node.name + " unlocked");
                }}
              />
            ) : (
              <p>Requires all prerequisites and 1 point.</p>
            )}
          </Modal>
        )}
      </>
    );
  if (page !== "statistics") return null;
  return (
    <>
      <div className="cards">
        {Object.entries({
          "Quests completed": stats.completed,
          "Total XP": stats.xp,
          "Bosses defeated": stats.wins,
          "Current streak": p.streak,
          "Best streak": p.longest,
        }).map(([k, v]) => (
          <article key={k}>
            <p>{k}</p>
            <h2>{v}</h2>
          </article>
        ))}
      </div>
      <div className="split">
        {weekly}
        <article>
          <h3>Monthly progression</h3>
          <p>XP earned · Last 30 days</p>
          <ResponsiveContainer width="100%" height={205}>
            <AreaChart data={stats.days}>
              <XAxis
                dataKey="day"
                tickFormatter={(d) => d.slice(5)}
                minTickGap={24}
              />
              <YAxis width={38} />
              {tooltip}
              <Area
                isAnimationActive={false}
                dataKey="xp"
                stroke="#24d6ee"
                fill="#06b6d448"
              />
            </AreaChart>
          </ResponsiveContainer>
        </article>
      </div>
      <div className="split">
        <article>
          <h3>Quest categories</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart layout="vertical" data={stats.categories}>
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={95} />
              {tooltip}
              <Column
                isAnimationActive={false}
                dataKey="completions_count"
                name="Quests"
                fill="#9a79fe"
                radius={5}
              />
            </BarChart>
          </ResponsiveContainer>
        </article>
        <article>
          <h3>Skill progression</h3>
          {branches.map((b) => {
            const n = g.skills.filter(
              (s) => s.branch === b && s.unlocked,
            ).length;
            return (
              <div key={b} className="mt-5">
                {b} · {n}/3
                <Bar value={n} max={3} />
              </div>
            );
          })}
        </article>
      </div>
    </>
  );
}
