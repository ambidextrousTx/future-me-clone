// frontend/src/inbox.js
import { API_URL } from "./config.js";

const list = document.querySelector("#inbox-list");
const status = document.querySelector("#inbox-status");

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function renderItem(email) {
  const li = document.createElement("li");

  const subject = document.createElement("strong");
  subject.textContent = email.subject;

  const arrived = document.createElement("time");
  arrived.dateTime = email.sent_at;
  arrived.textContent = `Arrived ${formatDate(email.sent_at)}`;

  const written = document.createElement("small");
  written.textContent = `Written ${formatDate(email.created_at)}`;

  li.append(subject, " ", arrived, " ", written);
  return li;
}

export async function loadInbox() {
  status.textContent = "Loading…";

  try {
    const response = await fetch(`${API_URL}/emails`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const emails = await response.json();

    list.replaceChildren(...emails.map(renderItem));
    status.textContent = emails.length === 0 ? "No letters have arrived yet." : "";
  } catch (err) {
    list.replaceChildren();
    status.textContent = "Could not load your inbox.";
  }
}
