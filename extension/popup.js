const apiURL = "http://localhost:5000/api/scan";
const scanBtn = document.getElementById("scanBtn");
const result = document.getElementById("result");
const message = document.getElementById("message");
const currentUrl = document.getElementById("currentUrl");
const statusDot = document.getElementById("statusDot");
const statusBadge = document.getElementById("statusBadge");
const riskScore = document.getElementById("riskScore");
const trustScore = document.getElementById("trustScore");
const domainAge = document.getElementById("domainAge");
const blacklist = document.getElementById("blacklist");
const reasons = document.getElementById("reasons");

function setTheme(status) {
  const cleanStatus = status || "neutral";
  result.className = `result ${cleanStatus}`;
  statusDot.className = `status-dot ${cleanStatus}`;
  statusBadge.className = `badge ${cleanStatus}`;
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDomainAge(days) {
  if (typeof days !== "number") return "Unknown";
  if (days < 1) return "Today";
  if (days === 1) return "1 day";
  return `${days} days`;
}

async function getCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function loadCurrentUrl() {
  const tab = await getCurrentTab();
  currentUrl.textContent = tab?.url || "No active tab URL found";
}

scanBtn.addEventListener("click", async () => {
  const tab = await getCurrentTab();
  const url = tab?.url;

  if (!url || !/^https?:\/\//i.test(url)) {
    message.textContent = "Open a website tab before scanning.";
    return;
  }

  scanBtn.disabled = true;
  scanBtn.textContent = "Scanning...";
  message.textContent = "";
  reasons.innerHTML = "";
  result.classList.remove("hidden");
  setTheme("neutral");

  try {
    const response = await fetch(apiURL, {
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

    setTheme(data.status);
    statusBadge.textContent = data.status.toUpperCase();
    riskScore.textContent = `${data.riskScore}/100`;
    trustScore.textContent = `${data.trustScore}/100`;
    domainAge.textContent = formatDomainAge(data.domain?.ageDays);
    blacklist.textContent = data.blacklist?.listed ? "Listed" : "Clear";

    const reasonList = data.reasons?.length ? data.reasons : ["No obvious risks found"];
    reasons.innerHTML = reasonList.map((reason) => `<li>${escapeHTML(reason)}</li>`).join("");
  } catch (error) {
    result.classList.add("hidden");
    message.textContent = "Could not connect to the backend on localhost:5000.";
  } finally {
    scanBtn.disabled = false;
    scanBtn.textContent = "Scan Current Site";
  }
});

loadCurrentUrl();
