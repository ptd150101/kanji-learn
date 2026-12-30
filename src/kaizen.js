// Prefer the common Sino-Vietnamese gloss in this course. 込 is a Japanese kokuji.
const kaizenGlosses = {
  任:"NHIỆM / NHẬM", 他:"THA", 価:"GIÁ", 投:"ĐẦU", 般:"BAN", 段:"ĐOẠN", 直:"TRỰC", 値:"TRỊ",
  授:"THỤ", 技:"KỸ", 汚:"Ô", 涙:"LỆ", 湿:"THẤP", 温:"ÔN", 仮:"GIẢ", 返:"PHẢN", 札:"TRÁT",
  機:"CƠ", 横:"HOÀNH", 協:"HIỆP", 勤:"CẦN", 吐:"THỔ", 泉:"TUYỀN", 込:"chữ Nhật", 選:"TUYỂN",
  訓:"HUẤN", 誌:"CHÍ", 守:"THỦ", 容:"DUNG", 暖:"NOÃN", 怖:"BỐ", 原:"NGUYÊN", 超:"SIÊU",
  固:"CỐ", 亡:"VONG", 忘:"VONG", 忙:"MANG", 刊:"SAN", 吹:"XUY", 輸:"THÂU", 触:"XÚC",
  苦:"KHỔ", 券:"KHOÁN", 祝:"CHÚC", 整:"CHỈNH", 章:"CHƯƠNG", 令:"LỆNH", 共:"CỘNG", 岩:"NHAM"
};
const kaizenAlternatives = {
  "重複":"じゅうふく", "腹痛":"はらいた", "洗面所":"せんめんしょ", "日本製":"にっぽんせい",
  "三角形":"さんかっけい", "四角形":"しかっけい", "他の":"たの"
};

// Keep the lesson and part in the key even when a word recurs in another lesson.
const kaizenRows = KAIZEN_LESSONS.flatMap(([start, end, groups], i) =>
  groups.flatMap(([kanji, words], j) => {
    const lesson = `K${i+1}.${j+1}`;
    return words.map(([word, reading, meaning, page]) => ({
      id: `${lesson}:${word}`, level: "N3", course: "kaizen", lesson,
      word, reading, meaning, page,
      focus: [...kanji].find(ch => word.includes(ch)),
      ...(kaizenAlternatives[word] ? {accepted:[reading, kaizenAlternatives[word]]} : {}),
      source: !page ? "Bổ sung" : page >= end-1 ? "Bài tập" : "Ví dụ"
    }));
  })
);

function kaizenLabel(item) {
  const [lesson, part] = item.lesson.slice(1).split(".");
  const page = item.page ? ` · PDF tr. ${item.page}` : "";
  return `Kaizen N3 · Bài ${lesson} · Phần ${part} · ${item.source}${page}`;
}

function usingKaizen() {
  return selectedLevel === "N3" && $("course").value === "kaizen";
}

function selectedKaizenRows(lessons) {
  const chosen = new Set(lessons);
  return kaizenRows.filter(row => chosen.has(row.lesson));
}

let kaizenSelection = new Set(["K1.1", "K1.2"]);

function renderKaizenPicker(root) {
  KAIZEN_LESSONS.forEach(([start, end, groups], i) => {
    const line = document.createElement("div");
    line.className = "kaizen-row";
    const both = document.createElement("button");
    both.type = "button";
    both.className = "secondary";
    both.textContent = `Bài ${i+1}`;
    both.title = `Chọn cả bài · PDF tr. ${start}–${end}`;
    both.onclick = () => {
      const boxes = [...line.querySelectorAll("input")];
      const check = boxes.some(box => !box.checked);
      boxes.forEach(box => box.checked = check);
      updateKaizenSelection();
    };
    line.append(both);
    groups.forEach(([kanji, words], j) => {
      const label = document.createElement("label");
      label.className = "chip";
      const key = `K${i+1}.${j+1}`;
      label.innerHTML = `<input type="checkbox" value="${key}" aria-label="Bài ${i+1} phần ${j+1}">
        <span><small>Phần ${j+1} · ${words.length} từ</small><b lang="ja">${kanji}</b></span>`;
      label.firstElementChild.checked = kaizenSelection.has(key);
      line.append(label);
    });
    root.append(line);
  });
  updateKaizenSelection();
}

function updateKaizenSelection() {
  if (!usingKaizen()) return;
  kaizenSelection = new Set(selectedLessons());
  const rows = selectedKaizenRows(kaizenSelection);
  $("kaizenCount").textContent = `${kaizenSelection.size} phần · ${rows.length} lượt từ`;
  if (!$("kaizenPreview").open) return;
  const list = $("kaizenGlossary");
  list.replaceChildren();
  let previous;
  for (const item of rows) {
    if (item.focus !== previous) {
      const heading = document.createElement("strong");
      heading.style.gridColumn = "1 / -1";
      heading.textContent = hanVietForWord(item.focus, "kaizen");
      list.append(heading);
      previous = item.focus;
    }
    const entry = document.createElement("div");
    entry.innerHTML = `<b lang="ja">${item.word}</b> <span lang="ja">${item.accepted?.join(" / ") || item.reading}</span>
      <div>${item.meaning}</div><small>${kaizenLabel(item)}</small>`;
    list.append(entry);
  }
}
