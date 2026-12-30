import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const {book, rows, select, glosses} = vm.runInNewContext(
  read("data/n3/kaizen.js") + "\n" + read("src/kaizen.js") +
  "\n({book:KAIZEN_LESSONS, rows:kaizenRows, select:selectedKaizenRows, glosses:kaizenGlosses})"
);
const hv = JSON.parse(read("han_viet.json"));

test("Kaizen covers 35 lessons, 70 parts and all 319 distinct characters", () => {
  assert.equal(book.length, 35);
  let next = 6;
  const chars = [];
  for (const [start, end, groups] of book) {
    assert.equal(start, next);
    next = end+1;
    assert.equal(groups.length, 2);
    for (const [kanji, entries] of groups) {
      for (const ch of kanji) {
        assert.ok(entries.some(([word]) => word.includes(ch)), ch);
        assert.ok(glosses[ch] || hv[ch], ch);
        chars.push(ch);
      }
      for (const [word, reading, meaning, page] of entries) {
        assert.match(reading,/^[ぁ-んァ-ヶー]+$/u, word);
        assert.ok(meaning.trim() && (page === 0 || (page > start && page <= end)), word);
      }
    }
  }
  assert.equal(next,214);
  assert.equal(chars.length,319);
  assert.equal(new Set(chars).size,319);
  assert.equal(new Set(rows.map(r => r.focus)).size,319);
  assert.equal(new Set(rows.map(r => r.id)).size,rows.length);
});

test("Kaizen part keys isolate courses, keep book order and include missing 泊", () => {
  assert.equal(select([1,2]).length,0);
  const sample = select(["K35.2","K8.1"]);
  assert.equal(sample[0].lesson,"K8.1");
  assert.ok(sample.some(x => x.word === "泊まる" && x.reading === "とまる"));
  assert.ok(sample.some(x => x.word === "器用" && x.reading === "きよう"));
  assert.ok(rows.every(x => x.focus && x.level === "N3" && x.course === "kaizen"));
  assert.ok(!rows.some(x => ["代じる","位じる","倍じる"].includes(x.word)));
});
