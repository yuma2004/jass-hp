/* JASS, inc.: progressive enhancement: mobile nav disclosure + 成果地点チューナー */
(() => {
  "use strict";

  /* ---------- Mobile nav disclosure ---------- */
  const toggle = document.querySelector(".nav__toggle");
  const menu = document.getElementById("site-menu");

  if (toggle && menu) {
    const setOpen = (open, { returnFocus = false } = {}) => {
      toggle.setAttribute("aria-expanded", String(open));
      menu.dataset.open = String(open);
      if (!open && returnFocus) toggle.focus();
    };

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false, { returnFocus: true });
      }
    });

    document.addEventListener("click", (event) => {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (!event.target.closest(".masthead")) setOpen(false);
    });

    const wide = window.matchMedia("(min-width: 60.0625rem)");
    wide.addEventListener("change", (event) => {
      if (event.matches) setOpen(false);
    });
  }

  /* ---------- 成果地点チューナー (Fulcrum Calibrator) ---------- */
  const instrument = document.getElementById("fulcrum");
  if (!instrument) return;

  const POINTS = {
    web: {
      name: "Web申込",
      desc: "初期流入の検証段階。申込完了を成果地点に設定し、JASSNETで広く検証。",
      route: "JASSNET（ASP）",
      topic: "asp",
      stage: "1/3",
      ratio: 0.1667,
    },
    visit: {
      name: "来店",
      desc: "店舗・対面業態向け。予約重複を防ぎながら来店確定を成果地点へ移行。",
      route: "JASSNET ＋ 予約連携開発",
      topic: "digital",
      stage: "2/3",
      ratio: 0.5,
    },
    contract: {
      name: "本契約",
      desc: "成約確定ベースの後払い設計。高単価商材で広告費リスクを最小化。",
      route: "JASSNET ＋ JASS Palette",
      topic: "asp",
      stage: "3/3",
      ratio: 0.8333,
    },
  };

  /* Model basis: 成果報酬 ≈ 50% of target sales, i.e. ≈ 2x return on ad spend. */
  const FEE_SHARE = 0.5;

  const out = (key) => instrument.querySelector(`[data-out="${key}"]`);
  const fields = {
    desc: out("desc"),
    sales: out("sales"),
    fee: out("fee"),
    multiple: out("multiple"),
    point: out("point"),
    route: out("route"),
    stage: out("stage"),
  };
  const carryText = document.querySelector('[data-out="carry"]');
  const carryInput = document.querySelector('[data-out="carry-input"]');
  const topicSelect = document.getElementById("inq-topic");
  const stops = instrument.querySelectorAll(".gauge__stop");
  const yen = new Intl.NumberFormat("ja-JP", { maximumFractionDigits: 0 });
  let currentPoint = POINTS.web;

  const write = (el, text) => {
    if (el && el.textContent !== text) el.textContent = text;
  };

  const render = () => {
    const pointKey = instrument.elements.point.value || "web";
    const sales = Number(instrument.elements.sales.value) || 300;
    const point = POINTS[pointKey] || POINTS.web;
    const fee = sales * FEE_SHARE;
    currentPoint = point;

    instrument.style.setProperty("--ratio", String(point.ratio));

    write(fields.desc, point.desc);
    write(fields.sales, yen.format(sales));
    write(fields.fee, yen.format(fee));
    write(fields.multiple, (sales / fee).toFixed(1));
    write(fields.point, point.name);
    write(fields.route, point.route);
    write(fields.stage, point.stage);

    const summary = `試算条件：成果地点「${point.name}」・目標月間売上 ${yen.format(sales)}万円（成果報酬目安 ${yen.format(fee)}万円）`;
    write(carryText, summary);
    if (carryInput) carryInput.value = `${point.name} / 目標月間売上${yen.format(sales)}万円 / 成果報酬目安${yen.format(fee)}万円`;

    stops.forEach((stop) => {
      stop.classList.toggle("is-active", stop.dataset.stop === pointKey);
    });
  };

  instrument.addEventListener("change", render);
  instrument.addEventListener("submit", (event) => event.preventDefault());
  document.querySelectorAll("[data-sync-calibrator]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (topicSelect && currentPoint && currentPoint.topic) topicSelect.value = currentPoint.topic;
    });
  });
  render();
})();

/* ---------- 事業領域 switcher + ご相談フォーム ---------- */
(() => {
  "use strict";

  /* Switcher: arrow keys move between tabs; without script every panel shows in order */
  const stacked = window.matchMedia("(max-width: 60rem)");

  document.querySelectorAll("[data-switch]").forEach((root) => {
    const list = root.querySelector('[role="tablist"]');
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
    if (!list || !tabs.length || panels.some((panel) => !panel)) return;

    const select = (index, { focus = false } = {}) => {
      tabs.forEach((tab, i) => {
        const on = i === index;
        tab.setAttribute("aria-selected", String(on));
        tab.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
      if (focus) tabs[index].focus();
    };

    const orient = () => list.setAttribute("aria-orientation", stacked.matches ? "vertical" : "horizontal");
    orient();
    stacked.addEventListener("change", orient);

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(i));
      tab.addEventListener("keydown", (event) => {
        const last = tabs.length - 1;
        const vertical = stacked.matches;
        let next = null;
        if (event.key === "ArrowRight" || (vertical && event.key === "ArrowDown")) next = i === last ? 0 : i + 1;
        else if (event.key === "ArrowLeft" || (vertical && event.key === "ArrowUp")) next = i === 0 ? last : i - 1;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = last;
        if (next === null) return;
        event.preventDefault();
        select(next, { focus: true });
      });
    });

    const start = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
    select(start < 0 ? 0 : start);

    document.querySelectorAll("[data-open-tab]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const idx = tabs.findIndex((t) => t.id === trigger.dataset.openTab);
        if (idx >= 0) select(idx);
      });
    });
  });

  /* Service inquiry triggers pre-select the corresponding topic */
  const topicSelect = document.getElementById("inq-topic");
  document.querySelectorAll("[data-select-topic]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (topicSelect && trigger.dataset.selectTopic) {
        topicSelect.value = trigger.dataset.selectTopic;
      }
    });
  });

  /* Inquiry form: validates when JS is active; remains disabled without JS so no PII leaks to URL */
  const form = document.querySelector("form.inquiry[data-endpoint]");
  if (!form) return;

  const status = form.querySelector(".inquiry__status");
  const submit = form.querySelector('[type="submit"]');
  const required = [...form.querySelectorAll("[required]")];
  form.noValidate = true;
  if (submit) submit.disabled = false;
  const MESSAGES = {
    name: { missing: "お名前を入力してください。" },
    email: {
      missing: "メールアドレスを入力してください。",
      format: "メールアドレスの形式を確認してください。例：name@example.co.jp",
    },
  };
  const NOT_SENT = "送信先は未接続のため送信されていません。contact@jass-inc.com または 050-1721-5801 へ直接ご連絡ください。";
  const FAILED = "送信できませんでした。contact@jass-inc.com または 050-1721-5801 へ直接ご連絡ください。";

  const errorFor = (field) => document.getElementById(`${field.id}-error`);

  const check = (field) => {
    const text = MESSAGES[field.name] || {};
    let message = "";
    if (!field.value.trim()) message = text.missing || "入力してください。";
    else if (field.validity.typeMismatch) message = text.format || "入力内容を確認してください。";
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    const help = errorFor(field);
    if (help) help.textContent = message;
    return !message;
  };

  required.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.hasAttribute("aria-invalid")) check(field);
    });
    field.addEventListener("blur", () => {
      if (field.value.trim()) check(field);
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const invalid = required.filter((field) => !check(field));
    if (invalid.length) {
      status.textContent = "入力内容を確認してください。";
      invalid[0].focus();
      return;
    }

    if (!form.dataset.endpoint) {
      status.textContent = NOT_SENT;
      return;
    }

    submit.setAttribute("aria-busy", "true");
    submit.disabled = true;
    status.textContent = "送信しています。";
    fetch(form.dataset.endpoint, { method: "POST", body: new FormData(form) })
      .then((response) => {
        status.textContent = response.ok ? "ご相談内容を受け付けました。担当者から折り返しご連絡します。" : FAILED;
        if (response.ok) form.reset();
      })
      .catch(() => {
        status.textContent = FAILED;
      })
      .finally(() => {
        submit.removeAttribute("aria-busy");
        submit.disabled = false;
      });
  });
})();
