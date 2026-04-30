# Phishing Detection Browser Extension

This project is a simple full-stack phishing detection system. It has a Chrome extension for scanning the website currently open in the browser and an Express backend that analyzes the URL, page HTML, domain information, blacklist status, and scan history.

The goal of the project is to help users quickly understand whether a website looks safe, suspicious, or dangerous before they continue using it.

## Main Features

- Scan the current browser tab from a Chrome extension.
- Analyze URL patterns that are common in phishing attacks.
- Fetch and inspect webpage HTML for suspicious forms, iframes, hidden inputs, and external scripts.
- Check domain age using RDAP domain registration data.
- Check malicious URL status using the URLhaus blacklist API.
- Calculate a simple risk score and trust score.
- Save scan history in a local JSON file.
- View and test scans from a simple admin dashboard.
- Show risk results using clear green, yellow, and red UI colors.

## Technologies Used

- JavaScript
- Node.js
- Express.js
- Chrome Extension Manifest V3
- Axios
- Cheerio
- Node.js file system module for JSON history storage
- RDAP domain lookup
- URLhaus blacklist API
- HTML and CSS

## Project Structure

```text
SKAY-PROJECT/
  README.md
  dashboard/
    index.html
    style.css
    script.js
  extension/
    manifest.json
    popup.html
    popup.js
    styles.css
  phising-detection-backend/
    package.json
    package-lock.json
    data/
      scans.json
    src/
      app.js
      controllers/
        scanControllers.js
      routes/
        scanRoutes.js
      services/
        blacklistChecker.js
        detectionEngine.js
        domainAnalyzer.js
        historyStore.js
        htmlAnalyzer.js
        urlAnalyzer.js
```

## How The System Works

1. The user opens a website in Chrome.
2. The user opens the extension popup and clicks **Scan Current Site**.
3. The extension gets the active tab URL using the Chrome Tabs API.
4. The extension sends the URL to the backend endpoint:

```text
POST http://localhost:5000/api/scan
```

5. The backend runs several checks:

- URL analysis
- HTML analysis
- Domain age analysis
- Blacklist API check

6. The backend combines the scores into a final risk score out of 100.
7. The backend returns the result to the extension.
8. The backend saves the scan result in `data/scans.json`.
9. The extension displays the result using risk colors:

- Green means safe.
- Yellow means suspicious.
- Red means phishing.

## Backend Folder

The backend is located in:

```text
phising-detection-backend/
```

It is responsible for receiving scan requests, analyzing websites, scoring risk, and saving scan history.

### `package.json`

This file contains the backend project metadata, dependencies, and scripts.

Important scripts:

```bash
npm start
npm run dev
```

`npm start` runs the backend normally.

`npm run dev` runs the backend with Nodemon, which restarts the server when files change.

### `src/app.js`

This is the main backend entry file.

It does the following:

- Creates the Express app.
- Enables CORS so the browser extension can call the backend.
- Enables JSON request bodies.
- Registers the scan routes under `/api`.
- Starts the server on port `5000`.

Main backend URL:

```text
http://localhost:5000
```

### `src/routes/scanRoutes.js`

This file defines the API routes for scanning and history.

Available routes:

```text
POST /api/scan
GET /api/history
GET /api/scans
```

`POST /api/scan` scans one URL.

`GET /api/history` returns recent saved scans.

`GET /api/scans` returns the last 10 scans for the admin dashboard.

### `src/controllers/scanControllers.js`

This file connects the routes to the business logic.

It has two main controller functions:

- `scanURL`
- `getScanHistory`
- `getScans`

`scanURL` receives a URL from the request body, sends it to the detection engine, saves the result, and returns the scan response.

`getScanHistory` and `getScans` read recent scan records from the JSON history file and return them as JSON.

## Backend Services

The `services` folder contains the main logic of the application.

### `src/services/detectionEngine.js`

This is the main scoring engine.

It combines the results from:

- `urlAnalyzer.js`
- `htmlAnalyzer.js`
- `domainAnalyzer.js`
- `blacklistChecker.js`

It calculates:

- `riskScore`
- `trustScore`
- `status`
- `breakdown`
- `reasons`

The final status is decided like this:

```text
60 to 100 = phishing
30 to 59  = suspicious
0 to 29   = safe
```

The trust score is calculated as:

```text
trustScore = 100 - riskScore
```

### `src/services/urlAnalyzer.js`

This file checks the structure of the URL.

It looks for signs such as:

- Very long URLs
- IP address instead of a domain name
- Too many subdomains
- Suspicious keywords like `login`, `verify`, `secure`, `account`, `bank`, and `wallet`
- Hyphens in the domain
- Non-HTTPS links
- Suspicious domain extensions like `.xyz`, `.top`, `.tk`, `.ml`, `.gq`, and `.cf`
- `@` symbols inside the URL

It also contains `normalizeURL`, which adds `https://` when a user enters a domain without a protocol.

### `src/services/htmlAnalyzer.js`

This file fetches and analyzes webpage HTML.

It uses:

- Axios to fetch the page.
- Cheerio to inspect the HTML.

It checks for:

- Password fields
- Empty form actions
- Forms submitting to another domain
- Many hidden inputs
- Iframes
- Many external scripts

These signs do not automatically prove phishing, but they increase the risk score because they are common in suspicious pages.

### `src/services/domainAnalyzer.js`

This file checks domain registration information.

It uses RDAP:

```text
https://rdap.org/domain/{domain}
```

It tries to find:

- Registered domain name
- Creation date
- Domain age in days
- Registrar

New domains are treated as more suspicious because many phishing domains are created shortly before being used.

Scoring example:

```text
Less than 30 days old = high risk increase
Less than 6 months old = medium risk increase
Unavailable domain age = small risk increase
```

Localhost and IP addresses are skipped for domain age lookup because they are not normal registered domains.

### `src/services/blacklistChecker.js`

This file checks whether a URL appears in a known malicious URL database.

It uses the URLhaus API:

```text
https://urlhaus-api.abuse.ch/v1/url/
```

If the URL is listed, the project gives it a high blacklist score because blacklist matches are strong evidence of danger.

If the API is unavailable, the system does not crash. It returns a small warning reason saying the blacklist check was unavailable.

### `src/services/historyStore.js`

This file handles the scan history JSON file.

It creates and uses:

```text
phising-detection-backend/data/scans.json
```

Saved fields:

- `url`
- `status`
- `riskScore`
- `confidence`
- `timestamp`

This allows the backend to keep a record of previous scans.

## Extension Folder

The extension is located in:

```text
extension/
```

It is the user-facing part of the project.

### `extension/manifest.json`

This is the Chrome extension configuration file.

It uses Manifest V3.

It defines:

- Extension name
- Extension version
- Extension description
- Required permissions
- Backend host permissions
- Popup file

Important permissions:

```json
"permissions": ["tabs", "activeTab"]
```

These permissions allow the extension to read the current active tab URL.

### `extension/popup.html`

This file contains the popup structure.

It includes:

- Project title
- Current URL display
- Scan button
- Risk score
- Trust score
- Status badge
- Domain age
- Blacklist status
- Reason list
- Error message area

### `extension/popup.js`

This file contains the extension behavior.

It does the following:

- Reads the current active tab URL.
- Sends the URL to the backend.
- Receives scan results.
- Updates the popup UI.
- Shows error messages when the backend is not running.
- Escapes result text before displaying it to avoid unsafe HTML injection.

### `extension/styles.css`

This file controls the extension design.

It gives the popup:

- Clean layout
- Modern spacing
- Rounded panels
- Risk color system
- Green safe state
- Yellow suspicious state
- Red phishing state

## Dashboard Folder

The dashboard is located in:

```text
dashboard/
```

It is a simple browser-based admin page for manually scanning URLs and viewing recent scans.

### `dashboard/index.html`

This file contains the dashboard layout:

- URL input
- Scan button
- Result section
- Recent scans section

### `dashboard/style.css`

This file styles the dashboard with a centered layout, clean panels, and risk colors.

### `dashboard/script.js`

This file connects the dashboard to the backend.

It calls:

- `POST /api/scan`
- `GET /api/scans`

It also refreshes the recent scans list after each new scan.

## API Documentation

### Scan URL

Endpoint:

```text
POST /api/scan
```

Example request:

```json
{
  "url": "https://example.com"
}
```

Example response:

```json
{
  "id": 1,
  "url": "https://example.com",
  "normalizedURL": "https://example.com",
  "riskScore": 5,
  "trustScore": 95,
  "status": "safe",
  "breakdown": {
    "urlScore": 0,
    "htmlScore": 0,
    "domainScore": 5,
    "blacklistScore": 0
  },
  "domain": {
    "domain": "example.com",
    "createdAt": null,
    "ageDays": null,
    "registrar": null,
    "source": "rdap"
  },
  "blacklist": {
    "provider": "URLhaus",
    "listed": false,
    "queryStatus": "no_results",
    "threat": null
  },
  "reasons": []
}
```

### Get Recent Scans

Endpoint:

```text
GET /api/scans
```

Optional query:

```text
GET /api/scans
```

Example response:

```json
{
  "scans": [
    {
      "url": "https://example.com",
      "status": "safe",
      "riskScore": 5,
      "confidence": "high",
      "timestamp": "2026-04-30T13:02:12.532Z"
    }
  ]
}
```

## How To Run The Project

### 1. Start the backend

Open a terminal in:

```text
phising-detection-backend/
```

Install dependencies if needed:

```bash
npm install
```

Start the backend:

```bash
npm start
```

For development:

```bash
npm run dev
```

The backend should run on:

```text
http://localhost:5000
```

### 2. Load the Chrome extension

1. Open Chrome.
2. Go to:

```text
chrome://extensions
```

3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select the `extension` folder.
6. Pin the extension.
7. Open any website and click the extension icon.
8. Click **Scan Current Site**.

## Important Defense Points

### What problem does this project solve?

Phishing websites trick users into entering sensitive information such as passwords, banking details, or wallet credentials. This project helps detect warning signs before a user trusts a page.

### Why use both frontend and backend?

The Chrome extension is lightweight and user-friendly, while the backend handles heavier work such as fetching HTML, checking domain age, calling blacklist APIs, calculating scores, and saving history.

### Why use a risk score?

A single phishing sign may not be enough to prove a website is dangerous. A risk score allows the system to combine several weak and strong signals into one final decision.

### Why use domain age?

Many phishing websites use newly registered domains. A very new domain is not automatically malicious, but it is a useful risk signal.

### Why use a blacklist API?

Blacklist APIs compare a URL against known malicious URLs. This gives the system an external threat intelligence signal instead of relying only on local rules.

### Why use JSON file storage?

JSON file storage is simple, local, and easy to explain. It is suitable for this project because the scan history is small and does not require a full database server.

### Why use Cheerio?

Cheerio allows the backend to inspect HTML like jQuery. It is useful for checking forms, password fields, iframes, and scripts without opening a real browser.

### Why is the system not 100 percent perfect?

Phishing detection is difficult because attackers constantly change their methods. This project uses rule-based detection and external checks, so it can reduce risk but cannot guarantee perfect detection.

## Strengths Of The Project

- Simple and understandable architecture.
- Clear separation between UI, routes, controllers, and services.
- Uses multiple detection methods instead of only one.
- Saves scan history locally.
- Handles unavailable external APIs without crashing.
- Uses safe UI rendering by escaping displayed reasons.
- Beginner-friendly code organization.

## Limitations

- It depends on the backend running locally.
- RDAP and URLhaus checks require internet access.
- Some safe websites may look suspicious because they use login forms, many scripts, or newer domains.
- Some phishing websites may avoid the checked patterns.
- It is rule-based, not machine-learning based.

## Possible Future Improvements

- Add authentication for users.
- Show scan history inside the extension UI.
- Add more blacklist providers.
- Add machine learning classification.
- Add screenshot-based page analysis.
- Add browser notifications for high-risk pages.
- Deploy the backend online instead of only using localhost.

## Plagiarism Safety Note

The code and documentation are written in original wording for this project. The implementation uses common programming concepts, public APIs, and standard library features, but the project structure, scoring flow, UI wording, and explanations are customized for this specific application.

## Quick Summary For Presentation

This project is a phishing detection browser extension and admin dashboard connected to a Node.js backend. The extension collects the current tab URL and sends it to the backend, while the dashboard can manually scan any URL. The backend checks the URL structure, webpage HTML, domain age, and blacklist status. It calculates a risk score, trust score, and confidence level, saves the scan in a JSON file, and returns the result using green, yellow, or red risk colors.
