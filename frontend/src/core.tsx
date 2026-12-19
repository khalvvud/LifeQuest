import axios from "axios";
import { create } from "zustand";
import toast from "react-hot-toast";
import { useState, type ReactNode } from "react";
export type Category = { id: number; name: string; branch: string };
export type Profile = {
  username: string;
  class: string;
  avatar: number;
  goals: string[];
  level: number;
  xp: number;
  gold: number;
  points: number;
  theme: string;
  language: string;
  alerts: number;
  streak: number;
  longest: number;
};
type Session = {
  user: null | { email: string; profile: Profile | null };
  categories: Category[];
  demo: boolean;
};
export const api = axios.create({
  baseURL: "/api",
  headers: { Accept: "application/json" },
});
export const useSession = create<{
  session?: Session;
  refresh: () => Promise<void>;
}>((set) => ({
  refresh: async () => {
    const { data } = await api.get("/session");
    set({ session: data.data });
  },
}));
export function report(e: unknown) {
  toast.error(
    axios.isAxiosError(e)
      ? e.response?.data?.message || "Cannot reach LifeQuest. Check the server."
      : "Could not complete that action.",
  );
}
export function Avatar({ id = 0, size = 42 }: { id?: number; size?: number }) {
  return (
    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        backgroundPosition:
          (id % 2) * 100 + "% " + Math.floor(id / 2) * 100 + "%",
      }}
    />
  );
}
export function Form({
  children,
  submit,
  label,
}: {
  children?: ReactNode;
  submit: (d: FormData) => Promise<void>;
  label: string;
}) {
  const [busy, set] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        set(true);
        try {
          await submit(new FormData(e.currentTarget));
        } catch (err) {
          report(err);
        } finally {
          set(false);
        }
      }}
    >
      {children}
      <button disabled={busy} className="primary">
        {busy ? "Working…" : label}
      </button>
    </form>
  );
}
export function Character({ p, after }: { p?: Profile; after?: () => void }) {
  const { session, refresh } = useSession();
  return (
    <Form
      label={p ? "Save profile" : "Begin adventure"}
      submit={async (d) => {
        await api.put("/profile", {
          ...Object.fromEntries(d),
          goals: d.getAll("goals"),
        });
        await refresh();
        after?.();
        toast.success("Character saved");
      }}
    >
      <label>
        Username
        <input
          name="username"
          required
          minLength={3}
          maxLength={22}
          defaultValue={p?.username}
        />
      </label>
      <div className="row">
        {[0, 1, 2, 3].map((i) => (
          <label key={i} className="choice">
            <input
              type="radio"
              name="avatar"
              value={i}
              defaultChecked={i === (p?.avatar ?? 0)}
            />
            <Avatar id={i} size={50} />
          </label>
        ))}
      </div>
      <label>
        Class
        <select name="class" defaultValue={p?.class}>
          {["Warrior", "Mage", "Assassin", "Scholar"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      Choose your goals
      <div className="row flex-wrap">
        {session?.categories.map((c) => (
          <label className="choice" key={c.id}>
            <input
              type="checkbox"
              name="goals"
              value={c.name}
              defaultChecked={p?.goals.includes(c.name)}
            />
            {c.name}
          </label>
        ))}
      </div>
    </Form>
  );
}
