import { afterEach, expect, it, vi } from "vitest";
import { enabled, report, setCounting } from "./spread";
afterEach(() => vi.unstubAllGlobals());

it("sends only start and finish with the same random code when enabled", () => {
  const post=vi.fn().mockResolvedValue({});
  const values = new Map<string,string>();
  vi.stubGlobal("localStorage", {
    getItem: (key:string) => values.get(key),
    setItem: (key:string,id:string) => values.set(key,id),
    removeItem: (key:string) => values.delete(key),
  });
  vi.stubGlobal("fetch",post);
  const day="2026-12-30";
  report(day,1);
  expect(post).not.toHaveBeenCalled();
  expect(setCounting(true)).toBe(true);
  for (let n=1;n<=5;n++) report(day,n);
  expect(post).toHaveBeenCalledTimes(2);
  const id=post.mock.calls[0][1].body.split("|")[0];
  expect(id).toMatch(/^[a-f0-9]{32}$/);
  expect(post.mock.calls.map(call=>call[1].body)).toEqual([id+"|"+day+"|start",id+"|"+day+"|finish"]);
  setCounting(false);
  expect(enabled()).toBe(false);
  report(day,1);
  expect(post).toHaveBeenCalledTimes(2);
});
