import { useEffect, useRef, useState } from "react";
import type { Song } from "../types";
import { spotifyAppUrl } from "../utils/songLinks";
import { filesForRound } from "../utils/roundFiles";

function LocalPlayer({ file, song }: { file: File; song: Song }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const player = ref.current!;
    const url = URL.createObjectURL(file);
    setFailed(false);
    player.src = url;
    // Devices that block automatic playback still have native play and seek controls.
    void player.play().catch(() => {});
    return () => {
      player.pause();
      player.removeAttribute("src");
      player.load();
      URL.revokeObjectURL(url);
    };
  }, [file]);

  return <>
    <audio ref={ref} controls aria-label={"Spela " + song.title}
      onError={() => setFailed(true)} />
    {failed && <p role="alert">Filen kan inte spelas. Välj en annan fil eller öppna Spotify.</p>}
  </>;
}

export function DailyListen({ song, songs }: { song: Song; songs: Song[] }) {
  const [files, setFiles] = useState(new Map<string, File>());
  const [message, setMessage] = useState("");
  const picker = useRef<HTMLDetailsElement>(null);
  const file = files.get(song.id);

  function choose(list: File[]) {
    if (!list.length) return;
    const matches = filesForRound(list, songs, song);
    if (!matches.size) {
      setMessage("Ingen träff. Välj en fil för låten som visas eller kontrollera filnamnen.");
      return;
    }
    setFiles(new Map([...files, ...matches]));
    setMessage(matches.size + (matches.size === 1 ? " fil vald." : " filer kopplade till omgången."));
    if (matches.has(song.id)) picker.current!.open = false;
  }

  return <div className="five-audio">
    {file ? <LocalPlayer file={file} song={song} /> :
      <a className="five-listen" href={spotifyAppUrl(song)} target="_blank" rel="noreferrer"
        aria-label={`Öppna i Spotify och sök efter ${song.title} med ${song.artist}`}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
          <path d="M9 5v10.3a4 4 0 0 0-1.6-.3C5 15 3 16.5 3 18.5S5 22 7.4 22s4.1-1.5 4.1-3.5V9L19 7.1v5.2a5 5 0 0 0-1.6-.3C15 12 13 13.5 13 15.5S15 19 17.4 19s4.1-1.5 4.1-3.5V2Z" />
        </svg>
        <span><b>Öppna i Spotify</b><small>Starta låten i sökresultatet.</small></span>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none"
          stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 18 18 6M7 6h11v11" />
        </svg>
      </a>}
    <details key={song.id} ref={picker}>
      <summary>{file ? "Byt ljudfil eller välj Spotify" : "Spela egen ljudfil"}</summary>
      <p>Välj en fil för låten som visas eller flera med filnamn som ”Artist – Titel”. Filerna stannar på din enhet.</p>
      <input type="file" multiple accept="audio/*" aria-label="Välj ljudfiler" onChange={event => {
        choose(Array.from(event.currentTarget.files ?? []));
        event.currentTarget.value = "";
      }} />
      {message && <p role="status">{message}</p>}
      {files.size > 0 && <button type="button" onClick={() => {
        setFiles(new Map());
        setMessage("");
        picker.current!.open = false;
      }}>Använd Spotify igen</button>}
    </details>
  </div>;
}
