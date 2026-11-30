// frontend/src/inbox.js
import { API_URL } from "./config.js";

const list = document.querySelector("#inbox-list");
const reader = document.querySelector("#inbox-reader");
const status = document.querySelector("#inbox-status");

let emails = [];

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function placeholder(text) {
  const p = document.createElement("p");
  p.textContent = text;
  return p;
}

function renderListItem(email) {
  const li = document.createElement("li");

  const link = document.createElement("a");
  link.href = `#inbox/${email.id}`;
  link.dataset.id = String(email.id);

  const subject = document.createElement("strong");
  subject.textContent = email.subject;

  const arrived = document.createElement("small");
  arrived.textContent = `Arrived ${formatDate(email.sent_at)}`;

  link.append(subject, arrived);
  li.append(link);
  return li;
}

function renderReader(email) {
  const title = document.createElement("h2");
  title.textContent = email.subject;

  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent =
    `Written ${formatDate(email.created_at)} · Arrived ${formatDate(email.sent_at)}`;

  const body = document.createElement("div");
  body.className = "body";
  // TEMPORARY: raw HTML source shown as text. Safe but ugly; replaced by
  // sanitized HTML rendering in the next step.
  body.textContent = email.body_html;

  reader.replaceChildren(title, meta, body);
}

function select(id) {
  list.querySelectorAll("a").forEach((a) => {
    if (a.dataset.id === id) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });

  if (!id) {
    reader.replaceChildren(placeholder("Select a letter to read it."));
    return;
  }

  const email = emails.find((e) => String(e.id) === id);
  if (email) renderReader(email);
  else reader.replaceChildren(placeholder("That letter isn't available."));
}

async function loadEmails() {
  status.textContent = "Loading…";
  try {
    const response = await fetch(`${API_URL}/emails`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    emails = await response.json();

    list.replaceChildren(...emails.map(renderListItem));
    status.textContent = emails.length === 0 ? "No letters have arrived yet." : "";
  } catch (err) {
    emails = [];
    list.replaceChildren();
    status.textContent = "Could not load your inbox.";
  }
}

export async function showInbox({ param, viewChanged }) {
  if (viewChanged) await loadEmails();
  select(param);
}
