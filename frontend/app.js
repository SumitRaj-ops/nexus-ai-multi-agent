const API_BASE = "https://nexus-ai-multi-agent-sumit-5783.vercel.app";
const agents = {
  supervisor: "Main AI Brain",
  research: "Research Agent",
  coding: "Coding Agent",
  data: "Data Agent"
};
const $ = selector => document.querySelector(selector);
const conversation = $("#conversation");
const welcome = $("#welcome");
const promptBox = $("#prompt");
const agentSelect = $("#agentSelect");
const sendBtn = $("#sendBtn");
const statusPill = $(".demo-pill");
const statusNote = $(".secure-note");
let busy = false;

function addMessage(kind, name, content) {
  const article = document.createElement("article");
  article.className = "message " + kind;
  const heading = document.createElement("div");
  heading.className = "message-head";
  heading.textContent = name;
  const body = document.createElement("div");
  body.textContent = content;
  article.append(heading, body);
  conversation.append(article);
  article.scrollIntoView({ behavior: "smooth", block: "end" });
}

function setBusy(value) {
  busy = value;
  sendBtn.disabled = value;
  sendBtn.textContent = value ? "…" : "➤";
}

async function sendTask(task) {
  if (busy) return;
  welcome.hidden = true;
  addMessage("user", "YOU", task);
  setBusy(true);
  const agent = agentSelect.value;
  addMessage("agent", agents[agent].toUpperCase(), "Thinking…");
  const pending = conversation.lastElementChild;
  const responseBody = pending.lastElementChild;

  try {
    const response = await fetch(API_BASE + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: task, agent })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = typeof data.detail === "string" ? data.detail : "Request failed (" + response.status + ").";
      throw new Error(detail);
    }
    responseBody.textContent = data.reply || "The AI returned an empty response.";
  } catch (error) {
    responseBody.textContent = "Could not get an AI response: " + error.message +
      "\n\nPlease check the backend deployment and Gemini API configuration.";
  } finally {
    setBusy(false);
    promptBox.focus();
  }
}

$("#chatForm").addEventListener("submit", event => {
  event.preventDefault();
  const task = promptBox.value.trim();
  if (!task || busy) return;
  promptBox.value = "";
  sendTask(task);
});

document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => {
    promptBox.value = button.dataset.prompt;
    promptBox.focus();
  });
});

$("#newChat").addEventListener("click", () => {
  conversation.replaceChildren();
  welcome.hidden = false;
  promptBox.focus();
});

$("#menuBtn").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#agentsNav").addEventListener("click", () => {
  alert("Available AI routes: Supervisor, Research, Coding and Data. Each route currently uses the Gemini model with a specialist instruction.");
});
$("#activityNav").addEventListener("click", () => {
  alert("Persistent activity history will be added with database storage in a later step.");
});

async function checkBackend() {
  try {
    const response = await fetch(API_BASE + "/health");
    const data = await response.json();
    if (!response.ok || data.status !== "ok" || !data.ai_configured) throw new Error("Backend not ready");
    statusPill.textContent = "LIVE AI";
    statusPill.classList.add("live-pill");
    statusNote.textContent = "● Gemini API connected";
  } catch {
    statusPill.textContent = "API OFFLINE";
    statusNote.textContent = "● Backend connection unavailable";
  }
}
checkBackend();
