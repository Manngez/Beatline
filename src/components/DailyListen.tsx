import { useEffect, useRef, useState } from "react";
import { ALL_SONGS } from "../data/songs";
import type { Song } from "../types";
import { spotifyAppUrl, spotifyTrackId } from "../utils/songLinks";
import { filesForRound } from "../utils/roundFiles";

export interface LibraryProps {
  files: Map<string, File>;
  setFiles: (files: Map<string, File>) => void;
}

// The native controls and the record share one element. Actual media events
// drive the motor, even when the browser requires a tap before playback.
export function useLocalPlayer(id: string | undefined, file: File | undefined) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const audio = ref.current;
    setPlaying(false);
    setFailed(false);
    if (!file || !audio) return;
    const url = URL.createObjectURL(file);
    const start = () => { setFailed(false); setPlaying(true); };
    const stop = () => setPlaying(false);
    const fail = () => { stop(); setFailed(true); };
    audio.addEventListener("playing", start);
    audio.addEventListener("pause", stop);
    audio.addEventListener("waiting", stop);
    audio.addEventListener("ended", stop);
    audio.addEventListener("error", fail);
    audio.src = url;
    void audio.play().catch(() => { /* Keep the native play button available. */ });
    return () => {
      audio.removeEventListener("playing", start);
      audio.removeEventListener("pause", stop);
      audio.removeEventListener("waiting", stop);
      audio.removeEventListener("ended", stop);
      audio.removeEventListener("error", fail);
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      URL.revokeObjectURL(url);
    };
  }, [file, id]);

  function toggle() {
    const audio = ref.current;
    if (!audio) return;
    if (!audio.paused) audio.pause();
    else void audio.play().catch(() => {
      if (ref.current === audio && audio.error) setFailed(true);
    });
  }
  return file ? { ref, playing, failed, toggle } : undefined;
}

interface Props extends LibraryProps {
  song: Song;
  player: ReturnType<typeof useLocalPlayer>;
}

export function DailyListen({ song, files, setFiles, player }: Props) {
  const [message, setMessage] = useState("");
  const spotifyLabel = spotifyTrackId(song) ? "Öppna i Spotify" : "Sök i Spotify";
  const picker = useRef<HTMLDetailsElement>(null);

  function choose(input: HTMLInputElement, folder: boolean) {
    const list = Array.from(input.files ?? []);
    input.value = "";
    if (!list.length) return;
    const matches = filesForRound(list, ALL_SONGS, folder ? undefined : song);
    if (!matches.size) {
      setMessage("Ingen träff. Välj en fil för låten som visas eller kontrollera artist och titel.");
      return;
    }
    setFiles(new Map([...files, ...matches]));
    setMessage(matches.has(song.id) ? "" : "Låten som visas saknas i det nya urvalet.");
    if (matches.has(song.id)) picker.current!.open = false;
  }

  return <div className="five-audio">
    {player && <audio ref={player.ref} controls aria-label={"Spela " + song.title} />}
    {player?.failed && <p role="alert">Filen kan inte spelas. Välj en annan fil eller öppna Spotify.</p>}
    <details ref={picker}>
      <summary>{player ? "Byt ljudkälla" : "Spela här"}</summary>
      <p>Spela dina egna ljudfiler direkt i Beatline. Välj en låt eller en musikmapp från iTunes.</p>
      <div className="library-pick">
        <label>Välj ljudfiler
          <input type="file" multiple accept="audio/*,.m4a,.mp3" aria-label="Välj ljudfiler"
            onChange={event => choose(event.currentTarget, false)} />
        </label>
        {"webkitdirectory" in HTMLInputElement.prototype && <label>Välj mapp
          <input type="file" {...{ webkitdirectory: "" }} aria-label="Välj musikmapp"
            onChange={event => choose(event.currentTarget, true)} />
        </label>}
      </div>
      <p>Välj mappen som innehåller artistmapparna eller filer som heter ”Artist – Titel”.</p>
      <p>Filerna stannar på enheten. Valet gäller tills du laddar om eller stänger fliken.</p>
      {files.size > 0 && <p>{files.size === 1 ? "1 låt kopplad." : files.size + " låtar kopplade."}
        {!player && !message && " Den här låten saknas."}</p>}
      {message && <p role="status">{message}</p>}
      {files.size > 0 && <button type="button" onClick={() => {
        setFiles(new Map());
        setMessage("");
        picker.current!.open = false;
      }}>Använd Spotify igen</button>}
    </details>
    {(!player || player.failed) &&
      <a className="five-listen" id="spotify" href={spotifyAppUrl(song)} target="_blank" rel="noreferrer"
        aria-label={`${spotifyLabel} – ${song.title} med ${song.artist}`}>
        {spotifyLabel}
      </a>}
  </div>;
}
