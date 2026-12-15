import { z } from "zod";
import { toHiragana } from "wanakana";
export const skills = ["aizuchi","numbers","register","circumlocution","substitution"];
export function nextSkill(history) {
  const latest = new Map();
  for (const e of history) if(e.type==="skill_gym_attempt" && skills.includes(e.payload.kind)){
    latest.delete(e.payload.kind);
    latest.set(e.payload.kind,e.payload.retry);
  }
  return [...latest].find(([,retry])=>retry)?.[0] ?? skills.find(k=>!latest.has(k)) ?? latest.keys().next().value;
}
export function milestones(log) {
  const known = new Set(),
    checked = new Set(),
    large = new Set(),
    later = new Set();
  let active;
  for (const p of log) {
    if (p.later) later.add(p.later + ":" + Math.floor(known.size / p.later));
    if (p.id && typeof p.known === "boolean") {
      if (p.known) known.add(p.id);
      else {
        known.delete(p.id);
        checked.delete(p.id);
        large.delete(p.id);
      }
    }
    if (!p.kind || !p.results) continue;
    if (p.results.length < p.kind) {
      active = p;
      continue;
    }
    active = null;
    later.delete(p.kind + ":" + Math.floor(known.size / p.kind));
    const pass = p.results.filter((x) => x.ok).length >= p.kind * 0.8;
    for (const { id, ok } of p.results) {
      if (!ok) {
        known.delete(id);
        checked.delete(id);
        large.delete(id);
      } else if (pass) {
        checked.add(id);
        if (p.kind === 50) large.add(id);
      }
    }
  }
  const small = [...known].filter((id) => !checked.has(id)),
    big = [...known].filter((id) => !large.has(id));
  const kind =
    active?.kind || (big.length >= 50 ? 50 : small.length >= 10 ? 10 : 0);
  const noticeId = kind + ":" + Math.floor(known.size / (kind || 1));
  return {
    noticeId,
    known,
    checked,
    kind,
    notify:
      !!kind &&
      !log.some(p=>p.notified===noticeId) &&
      !active &&
      !later.has(kind + ":" + Math.floor(known.size / kind)),
    ids: active?.ids || (kind === 50 ? big : small).slice(0, kind),
    results: active?.results || [],
  };
}
export function match(input, variants) {
  const clean = (s) =>
    toHiragana(s.normalize("NFKC")).replace(/[\p{P}\s]/gu, "");
  const a = clean(input);
  return (
    !!a &&
    variants.some((v) => {
      const b = clean(v);
      let d = Array.from({ length: b.length + 1 }, (_, i) => i);
      for (const c of a) {
        const r = [d[0] + 1];
        for (let i = 0; i < b.length; i++)
          r.push(Math.min(d[i] + Number(c !== b[i]), d[i + 1] + 1, r[i] + 1));
        d = r;
      }
      return d[b.length] <= Math.floor(b.length * 0.16);
    })
  );
}
export function mix(current, old, n) {
  return Array.from({ length: n }, (_, i) =>
    old.length && i % 3 === 1 ? old[Math.floor(i / 3) % old.length] : current,
  );
}
export function master(
  s = { level: 1, days: [], streak: 0 },
  { day, correct, speech, mixed },
) {
  let { level, days, streak, spoken } = s;
  if (!correct)
    return {
      level: Math.max(1, level - 1),
      days: [],
      streak: 0,
      due: day + (level >= 4 ? 7 : level === 3 ? 3 : 1),
    };
  days = [...new Set([...days, day])];
  streak++;
  if (level === 1) level = 2;
  else if (level === 2 && streak >= 3 && days.length >= 2) level = 3;
  else if (level === 3 && speech) {
    level = 4;
    spoken = day;
  } else if (level === 4 && mixed && day - spoken >= 7) level = 5;
  return {
    level,
    days,
    streak,
    spoken: spoken ?? null,
    due: day + (level >= 4 ? 7 : level === 3 ? 3 : 1),
  };
}
export const forms =
  "ます ない て た 辞書 なかった ば 意向 可能 受身 使役 命令".split(" ");
export const table =
  `いく 1 いきます いかない いって いった いく いかなかった いけば いこう いける いかれる いかせる いけ
かえる 1 かえります かえらない かえって かえった かえる かえらなかった かえれば かえろう かえれる かえられる かえらせる かえれ
たべる 2 たべます たべない たべて たべた たべる たべなかった たべれば たべよう たべられる たべられる たべさせる たべろ
する 3 します しない して した する しなかった すれば しよう できる される させる しろ
くる 3 きます こない きて きた くる こなかった くれば こよう こられる こられる こさせる こい
ある 1 あります ない あって あった ある なかった あれば あろう — — — あれ
いい i いいです よくない よくて よかった いい よくなかった よければ — — — — —
しずか na しずかです しずかじゃない しずかで しずかだった しずかだ しずかじゃなかった しずかなら — — — — —
ほん N ほんです ほんじゃない ほんで ほんだった ほんだ ほんじゃなかった ほんなら — — — — —`
    .split("\n")
    .map((s) => s.split(" "));
export function conjugate(w, g) {
  let s = w.slice(0, -1);
  if (g === "i") {
    if (w === "いい") s = "よ";
    return [
      w + "です",
      s + "くない",
      s + "くて",
      s + "かった",
      w,
      s + "くなかった",
      s + "ければ",
      ...Array(5).fill("—"),
    ];
  }
  if (["na", "N"].includes(g))
    return ["です", "じゃない", "で", "だった", "だ", "じゃなかった", "なら"]
      .map((x) => w + x)
      .concat(Array(5).fill("—"));
  if (g === "3") {
    const k = w.endsWith("くる");
    return (
      k
        ? "きます こない きて きた くる こなかった くれば こよう こられる こられる こさせる こい"
        : "します しない して した する しなかった すれば しよう できる される させる しろ"
    )
      .split(" ")
      .map((x) => w.slice(0, -2) + x);
  }
  const i = "うくぐすつぬぶむる".indexOf(w.at(-1)),
    two = g === "2";
  const stem = (row) => s + (two ? "" : row[i]);
  const a = stem("わかがさたなばまら"),
    e = stem("えけげせてねべめれ"),
    te =
      s +
      (two
        ? "て"
        : w === "いく"
          ? "って"
          : "って いて いで して って んで んで んで って".split(" ")[i]);
  const neg = w === "ある" ? "" : a;
  return [
    stem("いきぎしちにびみり") + "ます",
    neg + "ない",
    te,
    te.slice(0, -1) + (te.endsWith("で") ? "だ" : "た"),
    w,
    neg + "なかった",
    two ? s + "れば" : e + "ば",
    two ? s + "よう" : stem("おこごそとのぼもろ") + "う",
    ...(w === "ある"
      ? ["—", "—", "—"]
      : [
          two ? s + "られる" : e + "る",
          a + (two ? "られる" : "れる"),
          a + (two ? "させる" : "せる"),
        ]),
    two ? s + "ろ" : e,
  ];
}
const feedback = z.object({
  reply: z.string().optional(),
  corrected_text: z.string().min(1),
  understood: z.boolean().optional(),
  natural_version: z.string().optional(),
  reuse_phrase: z.string().optional(),
  errors: z
    .array(
      z.union([
        z.string(),
        z.object({
          span: z.string(),
          type: z.string(),
          vi: z.string(),
          ja: z.string(),
        }),
      ]),
    )
    .max(3)
    .optional(),
  register_check: z.string().optional(),
  confidence: z.number().min(0).max(1).optional(),
  model_answers: z.array(z.string().trim().min(1)).length(2).optional(),
  vocab: z.array(z.string()).optional(),
});
export function parseFeedback(raw) {
  try {
    return feedback.parse(
      JSON.parse(
        raw
          .slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)
          .replace(/,\s*([}\]])/g, "$1"),
      ),
    );
  } catch {
    return null;
  }
}
export function integratedTurns(lessons,end,studied,seed){
 const allowed=new Set(studied);
 let state=seed>>>0;
 const result=[];
 for(const item of lessons.slice(end-10,end)){
   if(!allowed.has(item.lesson))continue;
   const turns=item.roleplays[2].nodes.filter(t=>t.target==="L"+item.lesson);
   if(!turns.length)continue;
   state=(Math.imul(1664525,state)+1013904223)>>>0;
   const start=state%turns.length;
   result.push(...turns.slice(start).concat(turns.slice(0,start)).slice(0,3));
 }
 return result;
}
