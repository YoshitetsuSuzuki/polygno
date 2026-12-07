/* =========================================================
   PolyGuno site script
   ▼ 公開前にここを設定してください
   ========================================================= */
const CONFIG = {
  // お問い合わせの送信先メールアドレス（例: "info@polyguno.jp"）
  contactEmail: "",
  // 挑戦状の答え（大文字小文字は区別しません）
  puzzleAnswers: ["GUNO", "グノ", "ぐの"],
};

(() => {
  /* ---------- Year ---------- */
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- Mobile nav ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");
  const closeNav = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "メニューを開く");
  };
  toggle?.addEventListener("click", () => {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
  });
  nav?.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeNav));

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Title scramble ---------- */
  const scr = document.querySelector(".scramble");
  if (scr && !reduced) {
    const final = scr.dataset.text;
    const glyphs = "△□◇⬠⬡?!#01ABXYZ";
    let frame = 0;
    const total = 36;
    const tick = () => {
      const out = [...final].map((ch, i) => {
        const settleAt = 10 + i * 3;
        return frame >= settleAt ? ch : glyphs[(Math.random() * glyphs.length) | 0];
      }).join("");
      scr.textContent = out;
      if (++frame <= total) requestAnimationFrame(() => setTimeout(tick, 28));
      else scr.textContent = final;
    };
    tick();
  }

  /* ---------- Entrance animation (content is visible without it) ---------- */
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".reveal").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight) io.observe(el);
    });
  }

  /* ---------- Counters ---------- */
  const nums = document.querySelectorAll(".stats__num");
  const fmt = (n) => n.toLocaleString("ja-JP");
  const runCount = (el) => {
    const target = Number(el.dataset.count);
    if (reduced) { el.textContent = fmt(target); return; }
    const start = performance.now(), dur = 1400;
    const step = (t) => {
      const p = Math.min((t - start) / dur, 1);
      el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  nums.forEach((el) => (el.textContent = fmt(Number(el.dataset.count))));
  if ("IntersectionObserver" in window && !reduced) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    nums.forEach((el) => cio.observe(el));
  }

  /* ---------- Puzzle ---------- */
  const pForm = document.querySelector(".puzzle__form");
  const pRes = document.querySelector(".puzzle__result");
  const puzzle = document.querySelector(".puzzle");
  const norm = (s) => s.normalize("NFKC").trim().toUpperCase();
  pForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = norm(pForm.answer.value);
    if (!v) { pRes.className = "puzzle__result ng"; pRes.textContent = "答えを入力してください。"; return; }
    if (CONFIG.puzzleAnswers.map(norm).includes(v)) {
      pRes.className = "puzzle__result ok";
      pRes.textContent = "正解！ 4+3=7→G、6+6+5+4=21→U、5+5+4=14→N、5×3=15→O。Poly に続く名前の後半です。メンバー応募フォームの「合言葉」欄に書いてくれたら、ちょっといいことがあるかも。";
      puzzle.classList.add("solved");
    } else {
      pRes.className = "puzzle__result ng";
      pRes.textContent = "不正解です。角の数を数え直してみましょう。";
    }
  });

  /* ---------- Contact form ---------- */
  const form = document.getElementById("contact-form");
  const status = form?.querySelector(".contact__status");
  const setType = (type) => {
    form.querySelectorAll("[data-for]").forEach((f) => { f.hidden = f.dataset.for !== type; });
  };
  form?.querySelectorAll('input[name="type"]').forEach((r) =>
    r.addEventListener("change", () => setType(r.value))
  );
  document.querySelectorAll("[data-tab]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const r = form.querySelector(`input[name="type"][value="${btn.dataset.tab}"]`);
      if (r) { r.checked = true; setType(r.value); }
    })
  );

  const labels = {
    request: "制作のご依頼", join: "メンバー応募", other: "その他",
  };

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    form.querySelectorAll(".is-error").forEach((f) => f.classList.remove("is-error"));
    const missing = [];
    [["name", "お名前"], ["email", "メールアドレス"], ["message", "内容"]].forEach(([n, l]) => {
      const el = form.elements[n];
      if (!el.value.trim()) { missing.push(l); el.closest(".field").classList.add("is-error"); }
    });
    const email = form.elements.email;
    if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      missing.push("メールアドレスの形式");
      email.closest(".field").classList.add("is-error");
    }
    if (!form.elements.agree.checked) missing.push("個人情報の取り扱いへの同意");
    if (missing.length) { status.textContent = `未入力・不備があります：${missing.join("、")}`; return; }
    status.textContent = "";

    const type = form.elements.type.value;
    const lines = [`【種別】${labels[type]}`];
    const add = (label, name) => {
      const v = form.elements[name]?.value?.trim();
      if (v) lines.push(`【${label}】${v}`);
    };
    add("お名前", "name"); add("メール", "email");
    if (type === "request") { add("団体・会社名", "organization"); add("ご依頼内容", "kind"); add("開催予定時期", "date"); add("ご予算", "budget"); }
    if (type === "join") { add("興味のあるポジション", "role"); add("合言葉", "passcode"); }
    lines.push("", form.elements.message.value.trim());
    const body = lines.join("\n");
    const subject = `[PolyGuno] ${labels[type]}（${form.elements.name.value.trim()}様）`;

    form.querySelector(".confirm")?.remove();
    const box = document.createElement("div");
    box.className = "confirm";
    const h = document.createElement("h3");
    h.textContent = "送信内容をご確認ください";
    const pre = document.createElement("pre");
    pre.textContent = `件名：${subject}\n\n${body}`;
    const dest = document.createElement("p");
    dest.className = "confirm__dest";
    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;flex-wrap:wrap;gap:10px";

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "btn btn--ghost";
    copyBtn.textContent = "内容をコピー";
    copyBtn.addEventListener("click", () => {
      const fallback = () => {
        const range = document.createRange(); range.selectNodeContents(pre);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
        copyBtn.textContent = "選択しました（⌘/Ctrl+Cでコピー）";
      };
      try {
        navigator.clipboard.writeText(pre.textContent)
          .then(() => (copyBtn.textContent = "コピーしました"))
          .catch(fallback);
      } catch { fallback(); }
    });
    actions.append(copyBtn);

    if (CONFIG.contactEmail) {
      dest.append("上記の内容を、次のアドレスへメールでお送りください：");
      const b = document.createElement("b"); b.textContent = CONFIG.contactEmail; dest.append(b);
      const mail = document.createElement("a");
      mail.className = "btn btn--primary";
      mail.href = `mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      mail.textContent = "メールアプリで開く";
      actions.append(mail);
    } else {
      dest.textContent = "上記の内容をコピーして、公式SNSのDMにてお送りください。（メール窓口は準備中です）";
    }
    box.append(h, pre, dest, actions);
    form.append(box);
    box.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
  });
})();
