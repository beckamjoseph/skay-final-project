const apiBaseURL = "http://localhost:5000/api";

const scanForm = document.getElementById("scanForm");
const urlInput = document.getElementById("urlInput");
const scanButton = document.getElementById("scanButton");
const refreshButton = document.getElementById("refreshButton");
const message = document.getElementById("message");
const resultSection = document.getElementById("resultSection");
const statusBadge = document.getElementById("statusBadge");
const statusText = document.getElementById("statusText");
const riskScore = document.getElementById("riskScore");
const confidenceText = document.getElementById("confidenceText");
const reasonsList = document.getElementById("reasonsList");
const recentScans = document.getElementById("recentScans");

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatTime(value) {
  if (!value) return "Unknown time";
  return new Date(value).toLocaleString();
}

function setResultTheme(status) {
  const safeStatus = status || "safe";
  resultSection.className = `panel result-panel ${safeStatus}`;
  statusBadge.className = `badge ${safeStatus}`;
}

function showResult(data) {
  resultSection.classList.remove("hidden");
  setResultTheme(data.status);

  statusBadge.textContent = data.status;
  statusText.textContent = data.status;
  riskScore.textContent = `${data.riskScore}/100`;
  confidenceText.textContent = data.confidence || "medium";

  const reasons = data.reasons?.length ? data.reasons : ["No obvious risks found."];
  reasonsList.innerHTML = reasons.map((reason) => `<li>${escapeHTML(reason)}</li>`).join("");
}

function showRecentScans(scans) {
  if (!scans.length) {
    recentScans.innerHTML = `<p class="scan-meta">No scans saved yet.</p>`;
    return;
  }

  recentScans.innerHTML = scans
    .map(
      (scan) => `
        <article class="scan-item">
          <div>
            <p class="scan-url">${escapeHTML(scan.url)}</p>
            <span class="scan-meta">Score: ${scan.riskScore}/100 | ${formatTime(scan.timestamp)}</span>
          </div>
          <span class="scan-status ${scan.status}">${escapeHTML(scan.status)}</span>
        </article>
      `
    )
    .join("");
}

async function loadRecentScans() {
  try {
    recentScans.innerHTML = `<p class="scan-meta">Loading recent scans...</p>`;

    const response = await fetch(`${apiBaseURL}/scans`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not load scans");
    }

    showRecentScans(data.scans || []);
  } catch {
    recentScans.innerHTML = `<p class="message">Could not load recent scans. Make sure the backend is running.</p>`;
  }
}

scanForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const url = urlInput.value.trim();
  if (!url) return;

  message.textContent = "";
  scanButton.disabled = true;
  scanButton.textContent = "Scanning...";

  try {
    const response = await fetch(`${apiBaseURL}/scan`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ url })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Scan failed");
    }

    showResult(data);
    await loadRecentScans();
  } catch {
    message.textContent = "Scan failed. Make sure the backend is running on localhost:5000.";
  } finally {
    scanButton.disabled = false;
    scanButton.textContent = "Scan";
  }
});

refreshButton.addEventListener("click", loadRecentScans);

loadRecentScans();
