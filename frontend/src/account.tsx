import { useState } from "react";
import { Crown, Gift, Shield, Palette, Coins, Plus } from "lucide-react";
import { Avatar, Form, Character, useSession, api } from "./core";
import { Modal, Select, change, type Game, useGame } from "./game";
import toast from "react-hot-toast";
type Item = { name: string; type: string; id: number; price: number };
export type StoreData = {
  shop: Item[];
  inventory: { id: number; equipped: number; used: number; shop_item: Item }[];
  transactions: {
    id: number;
    created_at: string;
    label: string;
    amount: number;
  }[];
};
export function equipped(g: Game, type: string) {
  return g.inventory.find((i) => i.equipped && i.shop_item.type === type)
    ?.shop_item.name;
}
export function Portrait({ g }: { g: Game }) {
  const accessory = equipped(g, "Accessory"),
    Icon = accessory === "Star Crown" ? Crown : Shield;
  return (
    <span className="relative inline-flex">
      <Avatar id={g.profile.avatar} size={84} />
      {accessory && (
        <Icon
          className="absolute -top-4 left-1/2 -translate-x-1/2 fill-amber-600 text-yellow-300"
          size={29}
        />
      )}
    </span>
  );
}
export default function Account({ g, page }: { g: Game; page: string }) {
  const [modal, set] = useState(""),
    [item, pick] = useState<Item>(),
    p = g.profile;
  const { refresh, session } = useSession();
  const close = () => set("");
  const shop = page === "shop";
  const worn = g.inventory.filter((i) => i.equipped);
  async function sync() {
    await Promise.all([refresh(), useGame.getState().reload()]);
  }
  if (page === "profile")
    return (
      <>
        <div className="banner">
          <div className="row">
            <Portrait g={g} />
            <div>
              <h2>{p.username}</h2>
              <p>
                {p.class} · Level {p.level} ·{" "}
                {p.level >= 20
                  ? "Master"
                  : p.level >= 10
                    ? "Elite"
                    : "Adventurer"}
              </p>
              <p>{session?.user?.email}</p>
            </div>
          </div>
        </div>
        <div className="split">
          <article>
            <h3 className="mb-6">Edit character</h3>
            <Character p={p} after={() => void sync()} />
          </article>
          <article>
            <h3>Equipped items</h3>
            {!worn.length && <p>No items equipped</p>}
            {worn.map((i) => (
              <p className="my-4" key={i.id}>
                {i.shop_item.type} · {i.shop_item.name}
              </p>
            ))}
          </article>
        </div>
      </>
    );
  if (page === "settings")
    return (
      <div className="split">
        <article>
          <h3 className="mb-6">Preferences</h3>
          <Form
            label="Save settings"
            submit={async (d) => {
              await api.put("/profile", {
                username: p.username,
                class: p.class,
                avatar: p.avatar,
                goals: p.goals,
                theme: d.get("theme"),
                language: d.get("language"),
                alerts: d.has("alerts"),
              });
              await sync();
              toast.success("Preferences saved");
            }}
          >
            <Select
              label="Theme"
              name="theme"
              options={["Midnight", "Ocean"]}
              value={p.theme}
            />
            <label>
              Navigation and date language
              <select name="language" defaultValue={p.language}>
                <option value="en">English</option>
                <option value="fr">Français</option>
              </select>
            </label>
            <label className="row">
              <input
                type="checkbox"
                name="alerts"
                defaultChecked={!!p.alerts}
              />
              Save in-app notifications
            </label>
          </Form>
        </article>
        <article>
          <h3>Reset progress</h3>
          <p className="my-5">
            Delete quests, bosses, rewards and history. Your account and
            character choices stay.
          </p>
          <button
            className="secondary text-red-400"
            onClick={() => set("reset")}
          >
            Reset progress
          </button>
        </article>
        {modal === "reset" && (
          <Modal title="Erase all progress?" close={close}>
            <Form
              label="Permanently reset"
              submit={async (d) => {
                await change("/reset", Object.fromEntries(d));
                close();
                toast.success("Progress reset");
              }}
            >
              <label>
                Type RESET to confirm
                <input name="confirmation" required pattern="RESET" />
              </label>
            </Form>
          </Modal>
        )}
      </div>
    );
  if (!["shop", "inventory"].includes(page)) return null;
  const items = shop ? g.shop : g.inventory.map((i) => i.shop_item);
  return (
    <>
      <div className="between">
        <h3 className="gold">
          <Coins />
          {p.gold} Gold
        </h3>
        {shop && (
          <button className="primary" onClick={() => set("new")}>
            <Plus />
            Custom reward
          </button>
        )}
      </div>
      {!items.length && <p>Visit the shop to collect your first item.</p>}
      <div className="cards">
        {items.map((s) => {
          const Icon =
            s.type === "Reward"
              ? Gift
              : s.type === "Theme"
                ? Palette
                : s.type === "Title"
                  ? Shield
                  : Crown;
          const slot = g.inventory.find((i) => i.shop_item.id === s.id),
            owned = slot && !slot.used;
          return (
            <article key={s.id}>
              <div className="row">
                <span className="tile bg-violet-500/20 text-violet-300">
                  <Icon />
                </span>
                <div>
                  <h3>{s.name}</h3>
                  <p>{s.type}</p>
                </div>
              </div>
              {shop ? (
                <button
                  className="secondary"
                  disabled={!!owned}
                  onClick={() => {
                    pick(s);
                    set("buy");
                  }}
                >
                  {owned ? "Owned" : "Buy · " + s.price + " Gold"}
                </button>
              ) : (
                <button
                  className="secondary"
                  disabled={!!slot?.used}
                  onClick={async () => {
                    pick(s);
                    set("toggle");
                  }}
                >
                  {slot?.used
                    ? "Redeemed"
                    : s.type === "Reward"
                      ? "Redeem"
                      : slot?.equipped
                        ? "Unequip"
                        : "Equip"}
                </button>
              )}
            </article>
          );
        })}
      </div>
      <article>
        <h3>Gold history</h3>
        {!g.transactions.length && <p>No transactions yet</p>}
        {g.transactions.map((t) => (
          <p key={t.id} className="between py-4 border-b border-white/10">
            <span>
              {new Date(t.created_at).toLocaleDateString(p.language)} ·{" "}
              {t.label}
            </span>
            <b className="gold">
              {t.amount > 0 ? "+" : ""}
              {t.amount}
            </b>
          </p>
        ))}
      </article>
      {modal === "new" && (
        <Modal close={close} title="Real-life reward">
          <Form
            label="Add to shop"
            submit={async (d) => {
              await change("/shop", Object.fromEntries(d));
              close();
            }}
          >
            <label>
              Reward
              <input
                required
                name="name"
                placeholder="Movie night"
                maxLength={70}
              />
            </label>
            <label>
              Gold cost
              <input type="number" min={1} max={100000} required name="price" />
            </label>
          </Form>
        </Modal>
      )}
      {item && ["toggle", "buy"].includes(modal) && (
        <Modal title={item.name} close={close}>
          <Form
            label={shop ? "Confirm purchase" : "Confirm"}
            submit={async () => {
              await change(
                shop
                  ? "/shop/" + item.id + "/buy"
                  : "/inventory/" +
                      g.inventory.find((i) => i.shop_item.id === item.id)!.id +
                      "/toggle",
              );
              close();
              toast.success(shop ? "Added to inventory" : "Inventory updated");
            }}
          >
            <p>
              {shop
                ? "Spend " + item.price + " Gold?"
                : item.type === "Reward"
                  ? "Claim this reward in real life. This uses it once."
                  : equipped(g, item.type) === item.name
                    ? "Unequip item?"
                    : "Equip in the " + item.type + " slot?"}
            </p>
          </Form>
        </Modal>
      )}
    </>
  );
}
