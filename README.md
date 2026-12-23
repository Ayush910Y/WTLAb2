# Online Application & Registration Web Application

**Course:** Web Technology Laboratory (`BCSL504`) — Programming Assignment 2

A web application built with **HTML5, CSS3, JavaScript, jQuery, and PHP** for an online program application/registration form. Upon submission, data is validated both client-side (JavaScript/jQuery) and server-side (PHP), then displayed in a formatted, print-ready confirmation sheet in the browser.

## Project Structure

- `index.html` — Semantic HTML5 application form (with `DD-MM-YYYY` DOB format, `Male` / `Female` tick boxes, live pre-submission checklist) and confirmation view layout
- `css/style.css` — Responsive styling, validation states, checklist panel, receipt card layout, and `@media print` rules
- `js/script.js` — jQuery interactivity (live pre-submission checklist, auto-hyphen `DD-MM-YYYY` DOB + age calculation, mutually exclusive gender tick boxes, conditional permanent address, field validation, and `$.ajax` submission)
- `api/submit.php` — PHP backend handler (server-side validation, sanitization, Application ID generation, returning JSON for AJAX or standalone HTML confirmation for standard POST)
- `vercel.json`, `.vercelignore` — Vercel configuration using the `vercel-php` community runtime (`api/*.php`)

## Running Locally

Because the backend uses PHP (`api/submit.php`), serve the project with a PHP server (do not open `index.html` directly via `file://`).

### Option 1: PHP Built-in Server
```bash
php -S localhost:8000
```
Open `http://localhost:8000` in your browser.

### Option 2: XAMPP / WAMP / Laragon
1. Copy this folder into `htdocs/` (e.g., `C:\xampp\htdocs\assessment2`).
2. Start **Apache** in the XAMPP Control Panel.
3. Open `http://localhost/assessment2/`.

## Hosting on Vercel (No Docker)

1. Push this folder to a GitHub repository.
2. Sign in at [Vercel](https://vercel.com) and click **Add New... -> Project**, then import your GitHub repository.
3. Leave **Framework Preset** as **Other** (no build command needed; `vercel.json` configures `api/*.php` with `vercel-php@0.9.0`).
4. Ensure Project Settings -> **Node.js Version** is **22.x** (if prompted), and click **Deploy**.
5. Vercel will serve `index.html` statically and execute `api/submit.php` as a PHP serverless function.

*(Alternative: For traditional shared PHP hosting such as InfinityFree, upload `index.html`, `css/`, `js/`, and `api/` directly into `htdocs/`.)*
