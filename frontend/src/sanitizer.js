// frontend/src/sanitize.js
const CONFIG = {
  // Exactly what Quill's toolbar can produce, plus paragraphs and breaks.
  ALLOWED_TAGS: ["p", "br", "strong", "em", "u", "ul", "ol", "li", "a"],
  ALLOWED_ATTR: ["href"],
  ALLOW_DATA_ATTR: false,
  // Links may only point at web pages or mail addresses.
  ALLOWED_URI_REGEXP: /^(?:https?|mailto):/i,
  // Return a DOM fragment instead of a string, so the browser doesn't
  // re-parse sanitized markup (one less place for parser quirks to bite).
  RETURN_DOM_FRAGMENT: true,
};

// Every link opens in a new tab and can't reach back into this page.
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A") {
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer");
  }
});

export function sanitizeToFragment(html) {
  return DOMPurify.sanitize(html, CONFIG);
}
