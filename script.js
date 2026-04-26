// API base URL — points at the production Cloud Run service.
// Override locally to "https://chatbot-staging-4i3yzaaokq-ew.a.run.app"
// to test against staging.
const API_BASE = "https://chatbot-production-4i3yzaaokq-ew.a.run.app";

const form = document.getElementById("query-form");
const questionInput = document.getElementById("question");
const submitBtn = document.getElementById("submit-btn");
const statusSection = document.getElementById("status");
const statusText = document.getElementById("status-text");
const resultSection = document.getElementById("result");
const indicator = document.getElementById("indicator");
const answerEl = document.getElementById("answer");
const citationsWrapper = document.getElementById("citations-wrapper");
const citationsList = document.getElementById("citations");

// Map a citation's repo-relative source_file + section to the live
// docs.docker.com URL that the KB was scraped from.
//
//   kb/get-started/<rest>.md          ->  https://docs.docker.com/get-started/<rest>/#<slug>
//
// Slug rule (verified against three live pages on docs.docker.com): lowercase,
// strip apostrophes, replace any non-alphanumeric run with a hyphen, trim
// leading/trailing hyphens.
function slugifySection(section) {
  return section
    .toLowerCase()
    .replace(/['']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function citationUrl(sourceFile, section) {
  if (!sourceFile.startsWith("kb/") || !sourceFile.endsWith(".md")) {
    return null;
  }
  const path = sourceFile.slice("kb/".length, -".md".length);
  const slug = slugifySection(section);
  return `https://docs.docker.com/${path}/#${slug}`;
}

function showStatus(text, isError = false) {
  statusText.textContent = text;
  statusText.classList.toggle("error", isError);
  statusSection.hidden = false;
}

function hideStatus() {
  statusSection.hidden = true;
}

function renderResult(response) {
  resultSection.hidden = false;

  // Indicator pill
  if (response.is_refusal) {
    indicator.textContent = "Out of scope";
    indicator.className = "indicator refusal";
  } else {
    indicator.textContent = "Grounded";
    indicator.className = "indicator grounded";
  }

  // Answer text
  answerEl.textContent = response.answer;

  // Citations — rendered only when present; <details> stays closed by default.
  citationsList.innerHTML = "";
  if (response.citations && response.citations.length > 0) {
    citationsWrapper.hidden = false;
    citationsWrapper.open = false;
    for (const c of response.citations) {
      const li = document.createElement("li");
      const url = citationUrl(c.source_file, c.section);
      const link = document.createElement("a");
      link.href = url || "#";
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = c.source_file;
      const sectionEl = document.createElement("span");
      sectionEl.className = "section";
      sectionEl.textContent = c.section;
      li.appendChild(link);
      li.appendChild(sectionEl);
      citationsList.appendChild(li);
    }
  } else {
    citationsWrapper.hidden = true;
  }
}

async function submitQuery(question) {
  const resp = await fetch(`${API_BASE}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });

  if (resp.status === 422) {
    throw new Error("Question cannot be empty.");
  }
  if (!resp.ok) {
    throw new Error(`Server returned ${resp.status} ${resp.statusText}.`);
  }
  return resp.json();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const question = questionInput.value.trim();
  if (!question) return;

  resultSection.hidden = true;
  submitBtn.disabled = true;
  showStatus("Asking…");

  try {
    const response = await submitQuery(question);
    hideStatus();
    renderResult(response);
  } catch (err) {
    showStatus(err.message || "Something went wrong.", true);
  } finally {
    submitBtn.disabled = false;
  }
});
