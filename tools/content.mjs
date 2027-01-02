import { mkdir, writeFile, readFile } from "node:fs/promises";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { all, find, domains, search } from "../web/catalog.js";
import {
  shelves,
  courseList,
  subjectPack,
  checkPack,
  letterPair,
  sampleFor,
} from "../web/course.js";
import { directions, branches } from "../web/knowledge.js";
import { simulateChoice } from "../web/tryouts.js";

const out = new URL("../dist/topics/", import.meta.url);
await mkdir(out, { recursive: true });
const report = [];
const sha = (b) => createHash("sha256").update(b).digest("hex");
const assetHashes = new Set();
for (const id of new Set(all.map((x) => x.img))) {
  const hash = sha(
    await readFile(new URL("../web/assets/" + id + ".webp", import.meta.url)),
  );
  assert(!assetHashes.has(hash), "发现重复素材 " + id);
  assetHashes.add(hash);
}
for (const { d, scenes, cuts } of shelves) {
  const pack = subjectPack(d);
  assert.ok(checkPack(pack));
  const body = JSON.stringify(pack, null, 2),
    file = pack.id + ".json";
  await writeFile(new URL(file, out), body);
  const signatures = new Set(),
    pairs = new Set();
  for (const c of courseList(d)) {
    const forms = [1, 7].includes(d)
      ? letterPair(c)
      : [3, 4].includes(d)
        ? [0, 1].map((side) => simulateChoice(c.scene, d, c.i, side).html)
        : d === 8
          ? [0, 1].map((side) => sampleFor(c, side))
          : [];
    if (forms.length) {
      assert.notEqual(forms[0], forms[1], c.key);
      const pair = sha(JSON.stringify(forms));
      assert(!pairs.has(pair), c.key + " 重复对照");
      pairs.add(pair);
      forms.forEach((z) => signatures.add(sha(z)));
    }
  }
  const groups = branches.filter((b) => b.domain === d);
  const primary = directions.filter((t) => t.domain === d);
  const missing = groups.filter(
    (b) => !primary.some((x) => b.ids.includes(x.ids[0])),
  );
  assert.equal(missing.length, 0);
  report.push({
    domain: domains[d],
    techniques: all.filter((t) => t.d === d).length,
    subjects: scenes.length,
    operations: cuts.length,
    exercises: pack.entries.length,
    primary: primary.length,
    uniqueTextOrMarkup: signatures.size || null,
    file,
    sha256: sha(body),
  });
}
console.table(report.map(({ file, sha256, ...rest }) => rest));
console.log(
  "内置图像",
  assetHashes.size,
  "应用练习",
  report.reduce((s, x) => s + x.exercises, 0),
);
await writeFile(new URL("manifest.json", out), JSON.stringify(report, null, 2));
if (process.argv[2]) {
  const batch = JSON.parse(await readFile(process.argv[2], "utf8"));
  const average = (rows) =>
    rows.length
      ? Math.round((1000 * rows.filter(Boolean).length) / rows.length) / 10
      : null;
  const queries = batch.queries ?? [],
    sessions = batch.sessions ?? [],
    reviews = batch.reviews ?? [];
  for (const { text, accept } of queries)
    assert(text?.trim() && accept?.length && accept.every((id) => find(id)));
  for (const row of sessions)
    assert(
      Number.isFinite(row.seconds) &&
        row.seconds >= 0 &&
        ["unaided", "saved", "explained", "transferred"].every(
          (k) => typeof row[k] === "boolean",
        ),
    );
  for (const row of reviews)
    assert(["distinct", "kept"].every((k) => typeof row[k] === "boolean"));
  console.log({
    queries: queries.length,
    top3: average(
      queries.map(({ text, accept }) =>
        search(text)
          .slice(0, 3)
          .some((x) => accept.includes(x.id)),
      ),
    ),
    sessions: sessions.length,
    savedIn180: average(
      sessions.map((x) => x.unaided && x.saved && x.seconds <= 180),
    ),
    transfer: average(
      sessions.map((x) => x.unaided && x.explained && x.transferred),
    ),
    reviews: reviews.length,
    distinct: average(reviews.map((x) => x.distinct)),
    locks: average(reviews.map((x) => x.kept)),
  });
}
