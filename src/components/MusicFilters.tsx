import { MixShelf } from "./MixShelf";
import { useMemo, useState } from "react";
import { filterGroups, getSongsForCategory, hitGroup, optionCounts, type Filters } from "../data/songs";

interface Props {
  value: Filters;
  change: (filters:Filters)=>void;
  count: number;
  players: number;
}

export function MusicFilters({value,change,count,players}:Props) {
  const [open,setOpen]=useState("");
  const counts=useMemo(()=>open && open !== "mixes" ? optionCounts(value,open) : {},[value,open]);
  const hitsOnly = value[hitGroup.key]?.includes("hit") ?? false;
  const hitCount = useMemo(() => hitsOnly ? count :
    getSongsForCategory("mixed", {...value, [hitGroup.key]: ["hit"]}).length,
    [hitsOnly, count, value]);
  const active=Object.values(value).some(keys=>keys.length);
  const short=count<=players;
  return <div className="music-filters">
    <div className="mix-total">
      <strong aria-live="polite">{count.toLocaleString("sv-SE")} {count===1?"låt":"låtar"}</strong>
      <div className="mix-buttons">
        {active && <button type="button" onClick={()=>{ change({}); setOpen(""); }}>Rensa</button>}
        <button type="button" aria-expanded={open==="mixes"}
          onClick={()=>setOpen(open==="mixes"?"":"mixes")}>★ Mixar</button>
      </div>
    </div>
    {open==="mixes" && <MixShelf value={value} count={count} select={filters=>{
      change(filters);
      setOpen("");
    }} />}
    <button type="button" className="mix-toggle hit-selector" aria-pressed={hitsOnly}
      onClick={() => change({...value, [hitGroup.key]: hitsOnly ? [] : ["hit"]})}>
      <em aria-hidden="true">★</em>
      <b>{hitGroup.options.hit}</b>
      <span>{hitCount} {hitCount === 1 ? "låt" : "låtar"}</span>
      <i aria-hidden="true" />
    </button>
    {filterGroups.map(({key,label,options},index)=>{
      const selected=value[key]??[];
      const isCollection=key==="collection";
      const summary=selected.length ? selected.map(k=>options[k]).join(", ") :
        isCollection ? "Välj lista" : "Alla";
      return <div key={key} className="mix-group">
        <button type="button" className="mix-toggle" aria-expanded={open===key}
          onClick={()=>setOpen(open===key?"":key)}>
          <em aria-hidden>{String.fromCharCode(65 + index)}</em><b>{label}</b>
          <span>{isCollection && selected.length>1 ? selected.length+" listor valda" : summary}</span>
          <i aria-hidden>{open===key?"−":"+"}</i>
        </button>
        {open===key && <div className="mix-options">
          {Object.entries(options).map(([id,name])=>{
            const checked=selected.includes(id);
            const size=counts[id]??0;
            return <button type="button" key={id} aria-pressed={checked}
              onClick={()=>change({...value,[key]:checked?selected.filter(s=>s!==id):[...selected,id]})}>
              {isCollection ? <>{name} <small className="block">{checked?"✓ ":""}{size} {size===1?"låt":"låtar"}</small></> :
                <>{checked?"✓ ":""}{name} <small>{size}</small></>}
            </button>;
          })}
          <p>{isCollection
            ? "Välj flera listor för att blanda dem. Andra filter begränsar urvalet."
            : "Välj ett eller flera alternativ. Olika grupper kombineras."}</p>
          {key==="difficulty" && <p>Nivån uppskattar hur lätt låten är att känna igen.</p>}
        </div>}
      </div>;
    })}
    {short ? <p role="alert">Välj minst {players+1} låtar för {players} spelare. Ta bort något filter.</p> :
      count<players+9 && <p>Med så få låtar tar korten slut före tio poäng. Flest säkra kort vinner.</p>}
  </div>;
}
