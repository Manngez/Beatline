import { useState } from "react";
import type { Song } from "../types";
import type { DjAction } from "../utils/participantState";
import { qrImageUrl, spotifyAppUrl, spotifyTrackId } from "../utils/songLinks";

export function DjOption({ active, change }: {
  active: boolean;
  change: (active: boolean) => void;
}) {
  return <button type="button" className="dj-option" aria-pressed={active}
    onClick={() => change(!active)}>
    <span>
      <b>Turas om som spelledare</b>
      <span>Den som nyss gissade startar nästa spelares låt i Spotify.</span>
    </span>
    <i aria-hidden="true">{active ? "På" : "Av"}</i>
  </button>;
}

interface DjPanelProps {
  dj: string;
  guesser: string;
  track?: Pick<Song, "title" | "artist">;
  shared: boolean;
  remaining: number;
  onAction?: (action: DjAction) => void;
}

export function DjPanel({ dj, guesser, track, shared, remaining, onAction }: DjPanelProps) {
  const [open, setOpen] = useState(!shared);
  const [showQr, setShowQr] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);
  if (!onAction || !track) return <section className="dj-panel" role="status">
    <small>Vänta på musiken</small>
    <h2>{dj} är spelledare</h2>
    <p>{guesser} får gissa när låten är igång.</p>
  </section>;

  if (!open) return <section className="dj-panel">
    <small>Spelledare</small>
    <h2>Ge mobilen till {dj}</h2>
    <p>Bara {dj} ska se låten. {guesser} gissar.</p>
    <button className="primary" onClick={() => setOpen(true)}>Visa låten för {dj}</button>
  </section>;

  const link = spotifyAppUrl(track);
  const direct = !!spotifyTrackId(track);
  return <section className="dj-panel">
    <small>Bara för {dj} · Spelledare</small>
    <div className="dj-track">
      <i aria-hidden="true" />
      <div>
        <h2>{track.title}</h2>
        <b>{track.artist}</b>
      </div>
    </div>
    <a className="dj-search" href={link} target="_blank" rel="noreferrer">
      {direct ? "Öppna i Spotify" : "Sök i Spotify"} <span aria-hidden="true">↗</span>
    </a>
    <details onToggle={event => {
      setShowQr(event.currentTarget.open);
      setQrFailed(false);
    }}>
      <summary>QR-kod för en annan mobil</summary>
      {showQr && (qrFailed ?
        <p role="alert">Koden gick inte att ladda. Sök på titeln och artisten i Spotify.</p> :
        <>
          <img className="mx-auto my-3 w-48 max-w-full bg-white p-2" alt={direct ? "QR-kod till låten i Spotify" : "QR-kod till sökningen i Spotify"}
            src={qrImageUrl(link, 300)} referrerPolicy="no-referrer" onError={() => setQrFailed(true)} />
          <p>Skanna med mobilen som är kopplad till högtalaren. Håll skärmen vänd från den som gissar.</p>
        </>)}
    </details>
    <p>Starta låten i Spotify och gå tillbaka hit.
      {shared && " Dölj låten innan du lämnar över mobilen."}</p>
    <button className="primary" onClick={() => onAction({ type: "DJ", command: "ready", remaining })}>
      {shared ? "Dölj och lämna till " + guesser : "Dölj och låt " + guesser + " gissa"}
    </button>
    {remaining > 0 && <details>
      <summary>Hittar du inte låten?</summary>
      <button className="w-full" onClick={() => onAction({ type: "DJ", command: "redraw", remaining })}>
        Dra en ny låt utan kostnad
      </button>
    </details>}
  </section>;
}
