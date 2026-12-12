// Content comes from the JSON files in data/.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ICON = { play: "M8 5v14l11-7z", pause: "M7 5h4v14H7zM13 5h4v14h-4z" };
const LINE = 'fill="none" stroke="currentColor" stroke-width="1.8"';
const SOCIAL = {
  GitHub: `<path fill="currentColor" d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.55l-.02-2.02c-3.2.7-3.87-1.54-3.87-1.54-.53-1.35-1.3-1.71-1.3-1.71-1.06-.73.08-.72.08-.72 1.17.08 1.78 1.2 1.78 1.2 1.04 1.78 2.73 1.27 3.4.97.11-.76.41-1.27.75-1.57-2.55-.29-5.23-1.27-5.23-5.67 0-1.25.45-2.27 1.19-3.07-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.17.92-.26 1.9-.39 2.88-.39.98 0 1.96.13 2.88.39 2.2-1.48 3.17-1.17 3.17-1.17.64 1.59.24 2.77.12 3.06.74.8 1.18 1.82 1.18 3.07 0 4.41-2.69 5.37-5.26 5.65.42.36.8 1.07.8 2.16l-.01 3.2c0 .31.21.67.8.55A11.5 11.5 0 0 0 12 .5z"/>`,
  LinkedIn: `<path fill="currentColor" d="M20.45 20.45h-3.57v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.95v5.66H9.32V9h3.42v1.56h.05c.48-.91 1.66-1.85 3.41-1.85 3.65 0 4.33 2.4 4.33 5.53v6.21zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.56V9h3.56v11.45z"/>`,
  Phone: `<path ${LINE} d="M22 16.92v2a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 3.18 2 2 0 0 1 4.11 1h2a2 2 0 0 1 2 1.72c.12.86.32 1.7.58 2.5a2 2 0 0 1-.45 2.11L7.1 8.9a16 16 0 0 0 6 6l1.57-1.14a2 2 0 0 1 2.11-.45c.8.26 1.64.46 2.5.58A2 2 0 0 1 22 16.92z"/>`,
  Email: `<rect ${LINE} x="3" y="5" width="18" height="14" rx="2"/><path ${LINE} d="m3 7 9 6 9-6"/>`
};
const $ = id => document.getElementById(id);

async function loadJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json();
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    node.setAttribute(k, v === true ? "" : v);
  }
  node.append(...[children].flat().filter(c => c !== null && c !== undefined && c !== ""));
  return node;
}

function link(href, label, cls) {
  const external = /^https?:/.test(href) || href.includes(".pdf");
  return el("a", { href, class: cls, target: external && "_blank", rel: external && "noopener noreferrer" }, label);
}

function renderHeader(profile, about) {
  $("name").textContent = profile.name;
  $("mini-location").textContent = about.location;
  if (profile.avatar) $("avatar").src = $("hero-avatar").src = profile.avatar;
  for (const l of profile.links) {
    if (!SOCIAL[l.label]) continue;
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = SOCIAL[l.label];
    if (l.label === "Email" || l.label === "Phone") {
      $("top-social").append(el("span", { class: "contact-pill" }, [icon, l.href.replace(/^(mailto|tel):/, "")]));
    } else {
      const a = link(l.href, icon);
      a.setAttribute("aria-label", l.label);
      $("top-social").append(a);
    }
  }
}

function renderHero(profile, about) {
  const icon = e => el("span", { class: "icon", "aria-hidden": "true" }, e);
  $("hero-quote-text").textContent = about.quote;
  $("tagline").textContent = profile.tagline;
  $("location").textContent = about.location;
  $("hero-summary").append(...about.summary.map(s => el("span", { class: "badge" }, s)));
  $("availability").append(
    el("div", { class: "line" }, [icon("📣"), el("div", { class: "emph" }, about.availability.headline)]),
    el("div", { class: "line muted" }, [icon("📥"), link("#contact", about.availability.cta)])
  );
  $("resume-note").append(icon("📝"), el("span", { class: "muted" }, [
    "You can find my Resume ", link(`${about.resume}?v=${about.resumeVersion}`, "here"), "."
  ]));
}

// Clips play only while on screen, and stay paused once a visitor pauses them.
const onScreen = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) target.pause();
    else if (!still && !target.dataset.stopped) target.play().catch(() => {});
  }
}, { threshold: 0.3 });

function clip(f) {
  const v = el("video", { src: f.video, poster: f.poster, loop: true, playsinline: true, preload: "none", "aria-label": f.alt });
  v.muted = true;
  const button = el("button", { type: "button" });
  const sync = () => {
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${v.paused ? ICON.play : ICON.pause}"/></svg>`;
    button.setAttribute("aria-label", `${v.paused ? "Play" : "Pause"} ${f.title} video`);
  };
  v.addEventListener("play", sync);
  v.addEventListener("pause", sync);
  button.addEventListener("click", () => {
    if (v.paused) { delete v.dataset.stopped; v.play().catch(sync); }
    else { v.dataset.stopped = "1"; v.pause(); }
  });
  sync();
  onScreen.observe(v);
  return el("div", { class: "frame" }, [v, button]);
}

function chart(c) {
  return el("div", { class: "frame chart" }, [
    el("h4", {}, c.title),
    ...c.bars.map(b => {
      const bar = el("div", { class: b.ours ? "bar ours" : "bar" }, [
        el("div", {}, [el("span", {}, b.label), el("b", {}, b.value.toFixed(3))]),
        el("i", { "aria-hidden": "true" })
      ]);
      bar.style.setProperty("--w", `${b.value * 100}%`);
      return bar;
    })
  ]);
}

function renderFeatured(items) {
  $("featured-grid").append(...items.map(f => el("article", {}, [
    f.chart ? chart(f.chart) : clip(f),
    el("h3", {}, el("a", { href: f.href }, f.title)),
    el("p", {}, f.text),
    el("div", { class: "result" }, [el("b", {}, f.stat), el("span", {}, f.statLabel)])
  ])));
}

function row(dates, location, body) {
  return el("li", {}, [
    el("div", { class: "when" }, [el("span", {}, dates), el("span", {}, location)]),
    el("div", {}, body)
  ]);
}

function renderEducation(items) {
  $("education-list").append(...items.map(e => row(e.dates, e.location, [
    el("h3", {}, e.degree),
    el("p", { class: "org" }, `${e.school} · GPA ${e.gpa}`),
    e.tags?.length ? el("p", { class: "course" }, `Coursework: ${e.tags.join(", ")}.`) : null
  ])));
}

function renderTimeline(items) {
  const sorted = [...items].sort((a, b) => (b.sort || 0) - (a.sort || 0));
  $("timeline-list").append(...sorted.map(i => row(i.dates, i.location, [
    el("h3", {}, i.role),
    el("p", { class: "org" }, i.company),
    el("ul", { class: "points" }, i.highlights.map(h => el("li", {}, h)))
  ])));
}

function renderProjects(items) {
  $("projects-grid").append(...items.map(p => el("li", {}, [
    el("h3", {}, p.link ? link(p.link, p.title) : p.title),
    el("p", { class: "org" }, [p.org, p.when].filter(x => x && x !== "Various").join(" · ")),
    el("p", {}, p.description)
  ])));
}

function renderSkills(groups) {
  $("skills-grid").append(...groups.map(g => el("div", {}, [el("dt", {}, g.title), el("dd", {}, g.items.join(", "))])));
}

function renderContact(profile, about) {
  $("contact-location").textContent = about.location;
  $("contact-links").append(...profile.contact.filter(c => c.label !== "Alt Email").map(c =>
    link(c.href, c.label === "Email" ? c.value : c.label)));
}

async function boot() {
  $("year").textContent = new Date().getFullYear();
  try {
    const [profile, about, timeline, education, skills, projects] = await Promise.all(
      ["profile", "about", "timeline", "education", "skills", "projects"].map(n => loadJSON(`data/${n}.json`)));
    renderHeader(profile, about);
    renderHero(profile, about);
    renderFeatured(about.featured);
    renderEducation(education);
    renderTimeline(timeline);
    renderProjects(projects);
    renderSkills(skills);
    renderContact(profile, about);
    // The content arrives after load, so send links like #contact to the right place now.
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } catch (e) {
    console.error(e);
    $("hero-quote-text").textContent = "Some of this page didn't load. Please refresh it.";
  }
}

boot();
