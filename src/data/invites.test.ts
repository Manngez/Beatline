import { afterEach, expect, it, vi } from "vitest";
import { parseChallenge, shareText } from "./five";
import { nickname, publishStep, randomCode } from "./invites";

afterEach(()=>vi.unstubAllGlobals());
const day="2026-12-30";
const invite={id:"a".repeat(32),nick:"Åsa Ö",tracked:true};
it("keeps the same song date and score but generates different links for separate shares",()=>{
  const link=(x:typeof invite)=>new URL(shareText(day,350,"https://example.com/?old=1#dagens",x).split("\n").pop()!);
  expect(link(invite).search).toBe("");
  expect(parseChallenge(link(invite).hash,day)).toEqual({day,target:350,invite});
  expect(link({...invite,id:randomCode()}).hash).not.toEqual(link({...invite,id:randomCode()}).hash);
  expect(parseChallenge(link({...invite,tracked:false}).hash,day)?.invite?.tracked).toBe(false);
  expect(parseChallenge(link(invite).hash,"2026-12-29")).toBeNull();
  expect(parseChallenge(link(invite).hash.replace("350","3900"),day)).toBeNull();
  expect(parseChallenge("#dagens/v3/"+day+"/350/s"+invite.id+"/%E0",day)).toBeNull();
  expect(nickname(" <Abc>\n/")).toBe("Abc");
});
it("sends no untracked events and sends only the outgoing alias with a new link",async()=>{
  const fetch=vi.fn().mockResolvedValue({ok:true});
  vi.stubGlobal("fetch",fetch);
  await publishStep("share",day,{...invite,tracked:false},"Anna");
  expect(fetch).not.toHaveBeenCalled();
  await publishStep("copy",day,invite,"Anna","b".repeat(32));
  const body=JSON.parse(fetch.mock.calls[0][1].body);
  expect(body).toEqual({day,actor:expect.stringMatching(/^[0-9a-f]{32}$/),event:"copy",id:invite.id,nick:"Anna",parent:"b".repeat(32)});
});
it("links a reply and its onward shares without an identifier across unrelated challenges",async()=>{
  const post=vi.fn().mockResolvedValue({ok:true});
  vi.stubGlobal("fetch",post);
  vi.stubGlobal("localStorage",undefined);
  const incoming={...invite,id:"1".repeat(32)};
  await publishStep("start",day,incoming,"");
  await publishStep("finish",day,incoming,"");
  await publishStep("copy",day,{...invite,id:"2".repeat(32)},"",incoming.id);
  await publishStep("start",day,{...invite,id:"3".repeat(32)},"");
  const [start,end,forward,other]=post.mock.calls.map(call=>JSON.parse(call[1].body).actor);
  expect([end,forward]).toEqual([start,start]);
  expect(other).not.toEqual(start);
});
