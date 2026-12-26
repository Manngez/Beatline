import { useState } from "react";
import { groups, type Filters } from "../data/songs";

type Mix = { name: string; filters: Filters };
const KEY = "beatline.mixes.v1";
const presets: Mix[] = [
  { name: "Hockeykväll", filters: { theme: ["arena"], difficulty: ["level1", "level2"] } },
  { name: "90-talsfest", filters: { decade: ["1990"], theme: ["party", "sing"] } },
  { name: "Svenska hits", filters: { sweden: ["sw"], difficulty: ["level1"] } },
];

function readMixes(): Mix[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(data)) return [];
    return data.filter(mix => {
      if (!mix || typeof mix.name !== "string" || !mix.name.trim() ||
          !mix.filters || typeof mix.filters !== "object") return false;
      return Object.entries(mix.filters).every(([key, ids]) => {
        const group = groups.find(g => g.key === key);
        return group && Array.isArray(ids) && ids.every(id => typeof id === "string" &&
          Object.prototype.hasOwnProperty.call(group.options, id));
      });
    });
  } catch { return []; }
}

function describeMix(filters: Filters) {
  return groups.flatMap(group => (filters[group.key] ?? []).map(key => group.options[key])).join(", ");
}

export function MixShelf({ value, select, count }: {
  value: Filters; select: (filters: Filters) => void; count: number;
}) {
  const [mixes, setMixes] = useState(readMixes);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const description = describeMix(value);

  function save(next: Mix[], notice: string) {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setMixes(next);
      setMessage(notice);
      setName("");
    } catch { setMessage("Det går inte att spara mixar i den här webbläsaren."); }
  }

  return <div className="mix-shelf">
    <strong>Snabbval</strong>
    <div className="mix-presets">
      {presets.map(mix => <button type="button" key={mix.name}
        onClick={() => select(mix.filters)}>{mix.name}</button>)}
    </div>
    <strong>Mina mixar</strong>
    {mixes.map((mix, i) => <div key={mix.name} className="mix-saved">
      <button type="button" onClick={() => select(mix.filters)}>
        <b>{mix.name}</b><small>{describeMix(mix.filters)}</small>
      </button>
      <button type="button" aria-label={"Ta bort " + mix.name} onClick={() => {
        if (window.confirm("Ta bort mixen ”" + mix.name + "”?"))
          save(mixes.filter((_, n) => n !== i), "Mixen togs bort.");
      }}>×</button>
    </div>)}
    {description && count > 0 ? <form onSubmit={event => {
      event.preventDefault();
      const trimmed = name.trim();
      if (!trimmed) return;
      if (mixes.some(mix => mix.name.toLowerCase() === trimmed.toLowerCase())) {
        setMessage("Namnet används redan. Välj ett annat.");
        return;
      }
      save([{ name: trimmed, filters: value }, ...mixes], "Mixen sparades på den här enheten.");
    }}>
      <p>{description}</p>
      <div className="mix-saved">
        <input aria-label="Namn på mixen" placeholder="Namn på mixen" maxLength={25}
          value={name} onChange={event => { setName(event.target.value); setMessage(""); }} />
        <button type="submit" disabled={!name.trim()}>Spara mix</button>
      </div>
    </form> : <p>Välj musik med filtren nedan. Öppna sedan Mixar för att spara ditt urval här.</p>}
    <p role="status">{message}</p>
  </div>;
}
