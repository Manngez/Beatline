import { afterEach, expect, it, vi } from "vitest";
import { report, reportMatch } from "./spread";
afterEach(() => {vi.unstubAllGlobals(); vi.useRealTimers();});

it("counts the first and last guesses automatically, without browser storage or a stable ID", async () => {
  const post=vi.fn().mockResolvedValue({ok:true});
  vi.stubGlobal("localStorage",undefined);
  vi.stubGlobal("fetch",post);
  for(let n=1;n<=5;n++)await report(n);
  expect(post).toHaveBeenCalledTimes(2);
  const [start,finish]=post.mock.calls.map(call=>call[1].body);
  expect(start).toMatch(/^v2[|][a-f0-9]{32}[|]five[|]start[|]1$/);
  expect(finish).toMatch(/^v2[|][a-f0-9]{32}[|]five[|]finish[|]0$/);
  expect(start.split("|")[1]).not.toBe(finish.split("|")[1]);
  expect(post.mock.calls[0][1]).toMatchObject({credentials:"omit",referrerPolicy:"no-referrer"});
});

it("counts a match and rematch once, ignoring guests, resumed games, turns and resets", async () => {
  const post=vi.fn().mockResolvedValue({ok:true});
  vi.stubGlobal("fetch",post);
  for(const guest of [true,false]){
    const phases=["setup","listening","listening","result","listening","result","game-over","listening","setup"] as const;
    for(let i=1;i<phases.length;i++)await reportMatch(phases[i-1],phases[i],3,guest);
  }
  expect(post.mock.calls.map(call=>call[1].body.split("|").slice(2).join("|")))
    .toEqual(["match|start|3","match|finish|0","match|start|3"]);
});

it("reuses the event key on a transport retry",async()=>{
  vi.useFakeTimers();
  const post=vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue({ok:true});
  vi.stubGlobal("fetch",post);
  const sent=report(1);
  await vi.advanceTimersByTimeAsync(1500);
  await sent;
  expect(post).toHaveBeenCalledTimes(2);
  expect(post.mock.calls[1][1].body).toEqual(post.mock.calls[0][1].body);
});
