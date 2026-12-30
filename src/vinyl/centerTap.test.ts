import { expect, it } from "vitest";
import { countCenterTap } from "./centerTap";

it("requires seven center taps within four seconds, resetting after misses and success", () => {
  const taps: number[] = [];
  const tap = (now:number, x=110) => countCenterTap(taps, now, {left:10,top:50,width:200,height:200}, x, 150);
  for (let i=0; i<6; i++) expect(tap(i*300)).toBe(false);
  expect(tap(2000, 170)).toBe(false);
  expect(tap(2100)).toBe(false);
  for (let i=0; i<6; i++) expect(tap(7000+i*300)).toBe(false);
  expect(tap(9000)).toBe(true);
  expect(tap(9300)).toBe(false);
});
