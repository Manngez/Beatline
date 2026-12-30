export type Invite = { id: string; nick: string; tracked: boolean };
type Step = "copy" | "share" | "start" | "finish" | "menu";
const endpoint = "https://beatline-spelstatistik.mangelindkvist.chatgpt.site/invite";
const storageKey = "beatline.invite.browser.v1";
let memory = "";

export function randomCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, "0")).join("");
}
export function nickname(raw: string) {
  return Array.from(raw.normalize("NFC").replace(/[^-\p{L}\p{M}\p{N} ._’']/gu, "").trim()).slice(0,20).join("");
}
export function readInvite(value: string): Invite | undefined {
  const match = /^([su])([a-f0-9]{32})(?:\/(.{1,256}))?$/.exec(value);
  if (!match) return;
  try {
    return { id: match[2], tracked: match[1] === "s", nick: nickname(decodeURIComponent(match[3] || "")) };
  } catch { return; }
}
export function invitePart(invite: Invite) {
  const nick = nickname(invite.nick);
  return (invite.tracked ? "s" : "u") + invite.id + (nick ? "/" + encodeURIComponent(nick) : "");
}
function actorId() {
  if (memory) return memory;
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored && /^[a-f0-9]{32}$/.test(stored)) return memory = stored;
  } catch { /* Optional storage */ }
  memory = randomCode();
  try { localStorage.setItem(storageKey, memory); } catch { /* Current tab only */ }
  return memory;
}

export async function publishStep(event: Step, day: string, invite: Invite, alias: string, parent = "") {
  if (!invite.tracked) return true;
  try {
    const body = JSON.stringify({ event, day, id: invite.id, actor: actorId(), nick: nickname(alias), parent });
    for (let i=0; i<3; i++) {
      if (i) await new Promise(resolve=>setTimeout(resolve, i*1200));
      try {
        const response = await fetch(endpoint, {method:"POST", body, credentials:"omit", referrerPolicy:"no-referrer",
          redirect:"error", keepalive:true, signal:AbortSignal.timeout(6000)});
        if (response.ok) return true;
        if ([400,403,410].includes(response.status)) return false;
      } catch { /* Retry temporary errors. All operations are idempotent. */ }
    }
  } catch { /* A missing browser API must not block play. */ }
  return false;
}
