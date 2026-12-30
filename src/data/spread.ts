const key = "beatline.five.metrics.v1";
const endpoint = "https://beatline-spelstatistik.mangelindkvist.chatgpt.site/tick";

function player() {
  try {
    const id = localStorage.getItem(key);
    if (id && /^[a-f0-9]{32}$/.test(id)) return id;
  } catch { /* Optional, including in private mode. */ }
}

export function enabled() { return !!player(); }

export function setCounting(on: boolean) {
  try {
    if (!on) localStorage.removeItem(key);
    else if (!player()) {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      localStorage.setItem(key, Array.from(bytes, n=>n.toString(16).padStart(2,"0")).join(""));
    }
  } catch { /* Never block play if storage is unavailable. */ }
  return enabled();
}

export function report(day: string, guesses: number) {
  if (guesses !== 1 && guesses !== 5) return;
  const id = player();
  if (!id) return;
  const body = [id,day,guesses === 1 ? "start" : "finish"].join("|");
  void fetch(endpoint, {method:"POST", body, credentials:"omit", referrerPolicy:"no-referrer",
    redirect:"error", keepalive:true}).catch(() => { /* Statistics are best effort. */ });
}
