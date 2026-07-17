// ---------------------------------------------------------------------
// PROJECTS
// Add a new project by adding an object to this array — a card is
// generated for it automatically. No HTML editing required.
// ---------------------------------------------------------------------
const PROJECTS = [
  {
    title: "Predicting Currency Excess Returns with Economic Momentum",
    role: "Independent Quantitative Researcher",
    bullets: [
      "Replicated an economic-momentum factor strategy for currency excess returns and constructed a systematic long-short portfolio; achieved a backtested Sharpe ratio of 0.70.",
      "Evaluated strategy performance across macroeconomic regimes and identified material deterioration during recessionary periods, highlighting regime sensitivity and tail-risk exposure.",
      "Designed a dynamic allocation framework using macroeconomic warning signals and a contrarian momentum-value overlay to improve robustness during market stress.",
      "Developed an AI-finance research extension to model nonlinear relationships in cryptocurrency returns, linking factor-based asset pricing with machine-learning forecasting concepts."
    ],
    highlight: "Sharpe 0.70"
  },
  {
    title: "Data-Driven Strategy for Premiumization of Chinese Consumer Brands",
    role: "Core Team Member",
    bullets: [
      "Conducted multi-case financial and operating analysis to evaluate technology-led differentiation as a driver of pricing power and long-term competitive advantage.",
      "Applied correlation analysis to R&D expenditure and patent innovation data, identifying a strong positive relationship and translating the result into an evidence-based investment thesis.",
      "Synthesized quantitative findings with industry research to assess innovation intensity, ecosystem positioning, and potential value-creation mechanisms."
    ],
    highlight: "r = 0.842"
  }
  // ,{
  //   title: "Your next project title",
  //   role: "Your role",
  //   bullets: ["What you did", "What you found", "What it led to"],
  //   highlight: "optional key stat"
  // }
];

function renderProjects(){
  const grid = document.getElementById("projectsGrid");
  if(!grid) return;

  const cardsHtml = PROJECTS.map(p => `
    <article class="project-card">
      <p class="project-role mono">${escapeHtml(p.role)}</p>
      <h3 class="project-title">${escapeHtml(p.title)}</h3>
      <ul class="project-bullets">
        ${p.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join("")}
      </ul>
      ${p.highlight ? `<span class="project-highlight">${escapeHtml(p.highlight)}</span>` : ""}
    </article>
  `).join("");

  const emptyCard = `
    <article class="project-card project-card--empty">
      <span class="plus">+</span>
      <p>More projects coming soon.</p>
    </article>
  `;

  grid.innerHTML = cardsHtml + emptyCard;
}

function escapeHtml(str){
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ---------------------------------------------------------------------
// SCROLL REVEAL
// ---------------------------------------------------------------------
function initReveal(){
  const items = document.querySelectorAll(".reveal");
  if(!("IntersectionObserver" in window) || items.length === 0){
    items.forEach(el => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  items.forEach(el => observer.observe(el));
}

// ---------------------------------------------------------------------
// COPY EMAIL
// ---------------------------------------------------------------------
function initCopyEmail(){
  const btn = document.getElementById("copyBtn");
  const link = document.getElementById("emailLink");
  if(!btn || !link) return;

  btn.addEventListener("click", async () => {
    const email = link.textContent.trim();
    try{
      await navigator.clipboard.writeText(email);
      const original = btn.textContent;
      btn.textContent = "Copied!";
      setTimeout(() => { btn.textContent = original; }, 1800);
    }catch(err){
      // Clipboard API unavailable — the mailto link still works as a fallback.
    }
  });
}

// ---------------------------------------------------------------------
// FOOTER YEAR
// ---------------------------------------------------------------------
function setYear(){
  const el = document.getElementById("year");
  if(el) el.textContent = new Date().getFullYear();
}

// ---------------------------------------------------------------------
// CHAT WIDGET
// Talks to /api/chat (a Vercel serverless function backed by
// api/corpus.md). This only works once deployed on Vercel with
// ANTHROPIC_API_KEY set — it has no backend to call during local preview.
// ---------------------------------------------------------------------
function initChatWidget(){
  const toggle = document.getElementById("chatToggle");
  const panel = document.getElementById("chatPanel");
  const closeBtn = document.getElementById("chatClose");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatInput");
  const messagesEl = document.getElementById("chatMessages");

  if(!toggle || !panel || !form || !input || !messagesEl) return;

  const history = []; // { role: 'user' | 'assistant', content: string }
  let isSending = false;

  function openPanel(){
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    input.focus();
  }
  function closePanel(){
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  }

  toggle.addEventListener("click", () => {
    panel.hidden ? openPanel() : closePanel();
  });
  closeBtn.addEventListener("click", closePanel);
  document.addEventListener("keydown", (e) => {
    if(e.key === "Escape" && !panel.hidden) closePanel();
  });

  function appendMessage(role, text){
    const div = document.createElement("div");
    div.className = "chat-msg " + (
      role === "user" ? "chat-msg--user" :
      role === "error" ? "chat-msg--error" : "chat-msg--assistant"
    );
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  async function sendMessage(question){
    appendMessage("user", question);
    history.push({ role: "user", content: question });

    const pending = appendMessage("assistant", "…");
    pending.classList.add("chat-msg--pending");

    try{
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question,
          history: history.slice(0, -1).slice(-10)
        })
      });

      if(!res.ok){
        throw new Error("Request failed with status " + res.status);
      }

      const data = await res.json();
      const reply = (data && data.reply) ? data.reply : "Sorry, I couldn't find an answer to that.";

      pending.textContent = reply;
      pending.classList.remove("chat-msg--pending");
      history.push({ role: "assistant", content: reply });

    }catch(err){
      pending.remove();
      appendMessage("error", "Something went wrong reaching the assistant. Please try again, or use the contact section below.");
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if(isSending) return;

    const question = input.value.trim();
    if(!question) return;

    input.value = "";
    isSending = true;
    const sendBtn = form.querySelector(".chat-send");
    if(sendBtn) sendBtn.disabled = true;

    sendMessage(question).finally(() => {
      isSending = false;
      if(sendBtn) sendBtn.disabled = false;
      input.focus();
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderProjects();
  initReveal();
  initCopyEmail();
  setYear();
  initChatWidget();
});
