/**
 * Public pages the App Store needs (privacy policy, terms, support), served by the same Worker
 * so no separate website is required. English only for v1.
 * Contact details come from Worker vars (`LEGAL_NAME`, `SUPPORT_EMAIL` in wrangler.jsonc).
 */
import { LEGACY_FREE } from './lib/freeLimits.js';
import { PREMIUM_PER_DAY } from './lib/ratingAccess.js';

/** Days of the weekly workouts that are free: the same as WEEKS.freeDays in the app (npm run review:check compares them). */
export const FREE_DAYS = 3;

/** Face scans free in all: the same as FREE_LIMITS.scans in the app (npm run review:check compares them). */
export const FREE_SCANS = 1;
/** What 1.0.1 and earlier give for free: the pages are shared by every version still in use (lib/freeLimits.js). */
const LEGACY_SCANS = 3;

const UPDATED = { privacy: 'December 26, 2026', terms: 'December 25, 2026' };

const escape = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function contact(env) {
  const email = escape(env.SUPPORT_EMAIL || 'support email not set');
  const app = escape(env.APP_NAME || 'FaceRep');
  return { app, name: escape(env.LEGAL_NAME || `the developer of ${app}`), email, mail: `<a href="mailto:${email}">${email}</a>` };
}

function layout(title, body, app) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · ${app}</title>
<style>
  :root { --bg: #f4f5f7; --text: #111418; --muted: #5d6672; --accent: #c7261f; --card: #ffffff; --border: #dce0e6; }
  @media (prefers-color-scheme: dark) { :root { --bg: #0b0d10; --text: #f2f4f7; --muted: #9aa3af; --accent: #ff6b66; --card: #15181d; --border: #2a2f37; } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text); font: 17px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  main { max-width: 720px; margin: 0 auto; padding: 32px 16px 64px; }
  h1 { font-size: 30px; line-height: 1.2; margin: 0 0 4px; }
  h2 { font-size: 20px; margin: 32px 0 8px; }
  p, li { color: var(--text); }
  .muted { color: var(--muted); font-size: 15px; }
  a { color: var(--accent); }
  .card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 16px 20px; margin: 16px 0; }
  table { width: 100%; border-collapse: collapse; font-size: 15px; }
  th, td { text-align: left; vertical-align: top; padding: 8px; border-top: 1px solid var(--border); }
  nav { display: flex; gap: 16px; margin-bottom: 24px; font-size: 15px; }
</style>
</head>
<body><main>
<nav><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/support">Support</a></nav>
${body}
</main></body>
</html>`;
}

function privacy(env) {
  const c = contact(env);
  return layout(
    'Privacy policy',
    `<h1>Privacy policy</h1>
<p class="muted">Last updated ${UPDATED.privacy}</p>

<div class="card">
<strong>In short:</strong> ${c.app} has no account, no ads and no trackers. Your workouts, face scans, Coach chat and
settings are stored only on your iPhone. Only four things ever leave it: the questions you send to the AI Coach (after you agree),
what you send for an AI rating (one photo and, after a full face scan, the scan's numbers; after you agree), a random app
ID when Premium exercises download (so our server can check your subscription), and the purchase details Apple and
RevenueCat need to process a subscription. Apart from what you choose to send for an AI rating, camera pictures and face
data never leave your iPhone. We never sell or share your data for advertising.
</div>

<h2>Who we are</h2>
<p>${c.app} is published by ${c.name} ("we"). Contact: ${c.mail}. For EU and UK users, we are the data controller.</p>

<h2>Data that stays on your iPhone</h2>
<p>Your workout history (date, exercises, reps and duration), your Coach chat history, your focus area, who the exercise
pictures show (man or woman), your reminders and app settings are stored only in ${c.app}'s database on your device. We cannot see them. Reminders are scheduled locally by
iOS; their names, times and days only leave your iPhone with a Coach question (see below).</p>
<p>The optional workout mirror shows your front camera on the screen while you exercise, so you can check your form. The
picture is never recorded, saved or sent anywhere, and the camera is on only while the mirror is shown. Voice cues are
spoken by your iPhone's built-in voice, on the device. ${c.app} does not use your photo library, microphone, contacts or
location.</p>
<p><strong>Face data (move check).</strong> On iPhones that support Apple's face tracking (ARKit), the mirror's move check
reads how parts of your face move while the mirror is on, for example how far your eyebrows rise or your cheeks puff out,
and how far your head tilts, about 15 times a second. ${c.app} uses these readings only to show in the mirror whether it
sees the exercise's move and how many holds it saw in the current exercise. They are processed on your iPhone as you move
and then discarded: they are not stored, not even on your iPhone, never sent to us or anyone else, never used to identify
you, and never used for advertising, marketing or data mining. You can turn the move check off in Settings (Move check in
the mirror), or not use the mirror at all.</p>
<p><strong>Face data (face scan).</strong> The optional face scan uses the same face tracking for about 30 seconds while
you do six moves (raise your eyebrows, squint, smile, pucker your lips, open your mouth, puff your cheeks). For each scan
${c.app} saves, in its database on your iPhone, only the date and how far each move went on the left and right side of
your face compared with your relaxed face (a few numbers), so you can follow them over time. It never measures or saves the
shape of your face, never rates looks, and is not used to identify you. If you turn on progress photos, ${c.app} also takes
one photo of your relaxed face at the start of each scan and saves it in its own storage on your iPhone: not in your photo
library, excluded from iCloud and computer backups (so it does not move to a new iPhone), and readable only while your
iPhone is unlocked. To show a scan's result on that photo, your iPhone finds where your eyebrows, eyes, nose, lips and the
outline of your face are in it (with Apple's Vision). This happens on your iPhone; the places are used only to draw the
result, and are never saved, sent to anyone or used to identify you. You can delete one photo, all photos or a scan in the app at any time; Delete all data and deleting the
app delete them too. Progress photos are never sent to us or anyone else. The scan's numbers stay on your iPhone too,
except with the AI rating turned on: then a scan sends its separate photo and, if you go on to the moves, its numbers for
the rating (below). None of this is ever used for advertising, marketing or data mining.</p>
<p><strong>AI rating photo.</strong> The optional AI rating is part of the face scan.
Before the first one, the app asks for your permission and tells you what is sent and where it goes. With the AI rating
turned on, it takes one photo of your relaxed face with the front camera during the scan (or, from a scan's result, right
then), separate from any progress photo. After the relaxed face you choose: the rating now, from the photo alone (no
scan is saved), or after the moves, when the scan's numbers (how far and how evenly each move went) go with the photo
so the AI can comment on them. The app then sends them to our server, which passes them to Google's AI model (Google
Gemini API) to write the rating: a score out of 10 from the photo, a short note on the scan's numbers when they were sent,
and with Premium a score and a short note for your jawline, cheekbones, eyes, skin and symmetry, plus a tip. The photo and
the numbers are never given to any other AI model, and the app deletes the photo from your iPhone as soon as it has been
sent. Our server never stores the photo, the numbers or the rating. The rating (numbers and short texts) is saved only on
your iPhone, where you can delete it at any time. The photo and the numbers are used only to make your rating: never to
identify you, and never for advertising, marketing or data mining. You can withdraw your permission in Settings (AI
rating photos).</p>

<h2>Data that leaves your iPhone</h2>
<table>
<tr><th>What</th><th>When</th><th>Sent to</th><th>Why</th></tr>
<tr>
  <td><strong>Your Coach question</strong>: the text you type, the last few messages of the chat, an anonymous training
  context (your focus area, your current streak and how many workouts you did in the last 7 days), the names, times and
  days of your reminders (so the Coach can suggest changes to them, which you confirm in the app), whether the AI rating
  works on your iPhone (so the Coach mentions it only then), the app's language and version and a random app ID. After a
  face scan the app can fill in a question for you that names one area of your face, for example your cheeks: it never
  has a score in it, and it is sent only if you send it.<br><em>Please don't
  include your name or other details that identify you in questions.</em></td>
  <td>Only when you send a question, after you allowed the AI Coach on the consent screen</td>
  <td>Our server on Cloudflare, which has the answer written by Google's AI model (Google Gemini API) or, when it is
  unavailable, by an AI model that runs on Cloudflare (Cloudflare Workers AI). The app ID and your IP address are not
  given to either model.</td>
  <td>To answer your question</td>
</tr>
<tr>
  <td><strong>Your AI rating photo</strong>: one photo of your face from the front camera, after a full face scan its
  numbers, the app's language and version and a random app ID</td>
  <td>Only for a face scan with the AI rating turned on, after you allowed it on its consent screen</td>
  <td>Our server on Cloudflare, which passes the photo and the numbers (never the app ID or your IP address) to Google's AI
  model (Google Gemini API)</td>
  <td>To make your rating. Our server doesn't store the photo or the numbers, and the app deletes the photo right after
  sending</td>
</tr>
<tr>
  <td><strong>Premium download</strong>: the random app ID</td>
  <td>With Premium: after you buy or restore, and about once a day to check for updated exercises</td>
  <td>Our server on Cloudflare, which asks RevenueCat whether the ID has an active subscription</td>
  <td>To send you the Premium exercises (their texts, drawings and short videos). The app keeps them on your iPhone, so
  they work offline. Nothing about your workouts is sent.</td>
</tr>
<tr>
  <td><strong>Purchase data</strong>: the random app ID, App Store transaction and receipt details, device and app version</td>
  <td>When you view plans, buy, or restore purchases</td>
  <td>Apple (payment) and RevenueCat (subscription management)</td>
  <td>To sell and verify Premium</td>
</tr>
</table>

<h2>What our server keeps</h2>
<p>Our server does not store your questions or the AI answers, and it never logs request contents. We use Google's paid
Gemini API service: Google states that it does not use prompts or answers sent to it to improve its products, and that it
keeps them (including a photo and scan numbers sent for an AI rating) for a limited time only to detect abuse and for required legal
disclosures. Cloudflare states that it does not
use customer content sent to Workers AI to train models. To prevent abuse our server keeps two daily counters:
one keyed by the random app ID and one keyed by a one-way, secret-keyed hash of your IP address (the IP itself is never
stored). They are deleted automatically after about two days. Premium downloads have their own counters of the same kind.
For the free answers of version 1.0.1 and earlier it also keeps a count of them per random app ID, deleted after about
two months.
For AI ratings it keeps a count of ratings per random app ID (in all, and per day for about two days): never the photo
or the rating.
Cloudflare processes your IP address to deliver the request.</p>
<p>To check that a request really comes from ${c.app} on an iPhone, the app sends a one-time Apple DeviceCheck token with
Coach questions and AI ratings. Without Premium (version 1.0.1 and earlier) our server passes it to Apple to check that it
is valid; it never stores it. To check Premium for the
Coach, the AI rating and the Premium downloads, our server asks RevenueCat whether the random app ID has an active subscription.</p>

<h2>Service providers</h2>
<ul>
  <li><strong>Google LLC</strong>: writes the AI Coach's answers and the AI ratings (Gemini API).</li>
  <li><strong>Cloudflare, Inc.</strong>: hosts our server and runs the backup AI model (Workers AI).</li>
  <li><strong>RevenueCat, Inc.</strong>: manages subscriptions and purchases.</li>
  <li><strong>Apple Inc.</strong>: App Store payments, DeviceCheck (the token check above), and optional crash reports
  and app analytics you choose to share with developers in iOS settings.</li>
</ul>
<p>We share data with these providers only to run ${c.app}, and each of them protects it at least as well as this
policy describes (the same or equal protection). They may process data in the United States and other countries.
Where required, transfers rely on the providers' Standard Contractual Clauses or equivalent safeguards.</p>

<h2>Legal bases (EU/UK)</h2>
<ul>
  <li>AI Coach: your <strong>consent</strong> (Art. 6(1)(a) GDPR). You can withdraw it any time in Settings → Allow AI Coach.</li>
  <li>Purchases and Premium: <strong>performance of a contract</strong> (Art. 6(1)(b)).</li>
  <li>Abuse prevention counters: our <strong>legitimate interest</strong> in keeping the service available and costs under control (Art. 6(1)(f)).</li>
</ul>

<h2>Your choices and rights</h2>
<ul>
  <li><strong>Delete your data:</strong> Settings → Delete all data, or delete the app. This erases your workouts, face
  scans with their photos, AI ratings, chat and settings from your iPhone. A random app ID stays in the iPhone's Keychain so your subscription keeps working.</li>
  <li><strong>Stop AI processing:</strong> turn off Settings → Allow AI Coach. ${c.app} then sends no Coach questions to our server.
  For the AI rating, turn off Settings → AI rating photos: no photo or scan numbers are sent until you agree again.</li>
  <li><strong>Subscriptions:</strong> manage or cancel in your Apple Account settings.</li>
  <li>Depending on where you live, you may have rights to access, correct, delete or port your data, to object or restrict
  processing, and to complain to your data protection authority. Because we don't keep an account or your workout data,
  most requests are fulfilled by the in-app controls above; for anything else, email ${c.mail}.</li>
</ul>

<h2>AI-generated images</h2>
<p>The exercise drawings and the photos in ${c.app} are AI-generated and show fictional people.</p>

<h2>Children</h2>
<p>${c.app} is not directed to children under 13, and we do not knowingly collect data from them.</p>

<h2>Not medical advice</h2>
<p>${c.app} is a fitness and wellness app. It does not diagnose or treat any condition. The AI Coach gives general tips and
can be wrong.</p>

<h2>Changes</h2>
<p>If we change this policy, we'll update this page and the date above.</p>`,
    c.app,
  );
}

function terms(env) {
  const c = contact(env);
  return layout(
    'Terms of use',
    `<h1>Terms of use</h1>
<p class="muted">Last updated ${UPDATED.terms}</p>

<p>These terms apply to the ${c.app} app, published by ${c.name}. By using ${c.app} you agree to them and to
<a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Apple's Standard License Agreement (EULA)</a>.
If the two conflict, Apple's EULA applies.</p>

<h2>Exercise safety and no medical advice</h2>
<p>${c.app} offers general facial exercises for fitness and wellness. It is <strong>not a medical device</strong> and does
not diagnose, treat or prevent any condition. Exercises can tone muscles and improve posture; they do not change bone
structure, and results differ from person to person. Move gently and stop right away if anything hurts. If you have jaw
pain, clicking or a jaw joint problem (TMJ), or any medical condition, ask a doctor or dentist before doing jaw exercises.
AI Coach answers are generated automatically and may be wrong.</p>

<h2>Premium subscriptions and purchases</h2>
<ul>
  <li>Premium is offered as auto-renewing weekly, monthly and yearly subscriptions. Prices are shown in the app before you buy.</li>
  <li>A set of exercises, the first ${FREE_DAYS} days of the weekly workouts (made from those exercises) and ${FREE_SCANS}
  face scan are free. The free scan shows one of its scores, the lowest. Premium unlocks every day of the weekly
  workouts, every exercise, every score of the face scan, unlimited face scans,
  unlimited AI Coach answers for personal use (see fair use below), and a full AI rating (every
  part and a tip) ${PREMIUM_PER_DAY === 1 ? 'once' : `${PREMIUM_PER_DAY} times`} a day. The AI Coach and the AI rating are part of Premium only.
  A scan made with Premium keeps all its scores if the subscription ends.</li>
  <li>${c.app} 1.0.1 and earlier: ${LEGACY_SCANS} face scans with every score, ${LEGACY_FREE.answersPerMonth} AI Coach
  answers a month and ${LEGACY_FREE.ratings} AI rating (the overall score and a short summary) are free. After you update
  the app, the point above applies, and the scans and ratings you already have stay visible in full.</li>
  <li>The Premium exercises are downloaded to your iPhone once you subscribe, so the first time needs an internet connection.</li>
  <li>The AI rating is an AI's estimate of one photo, for your own self-improvement. Light, angle and expression change
  it. It is not a measurement, not medical advice and not a judgment of your worth. Rate only your own face.</li>
  <li>Payment is charged to your Apple Account at confirmation of purchase.</li>
  <li>Subscriptions renew automatically unless cancelled at least 24 hours before the end of the current period. Your account is charged for renewal within 24 hours before the end of the period.</li>
  <li>You can manage and cancel subscriptions in your Apple Account settings after purchase.</li>
  <li>If a free trial is offered, any unused part of it is forfeited when you buy a subscription.</li>
  <li>Refunds are handled by Apple under its policies.</li>
</ul>

<h2>AI Coach and fair use</h2>
<p>The AI Coach is part of Premium. With Premium, Coach answers are unlimited for personal
use. To keep the service available for everyone, automated or abusive use (far more questions than one person asks in a
day) may be paused until the next day. We may
change or discontinue AI features, for example if a provider changes its service.</p>

<h2>Your data</h2>
<p>Your workouts and chat stay on your device. See our <a href="/privacy">privacy policy</a>.</p>

<h2>Acceptable use</h2>
<p>Don't misuse the app or our server, for example by automating requests, trying to bypass limits, or reverse engineering
the service beyond what the law allows.</p>

<h2>Liability</h2>
<p>${c.app} is provided "as is". To the extent the law allows, we are not liable for indirect or consequential damages, or
for injuries from exercises done against the safety guidance. Nothing in these terms limits rights you have under consumer
protection laws that cannot be waived.</p>

<h2>Changes and contact</h2>
<p>We may update these terms; the date above shows the latest version. Questions: ${c.mail}.</p>`,
    c.app,
  );
}

function support(env) {
  const c = contact(env);
  return layout(
    'Support',
    `<h1>${c.app} support</h1>
<p>Questions, bugs or feedback? Email ${c.mail}. We usually reply within 2 business days.</p>

<h2>Common questions</h2>
<p><strong>Where is my data?</strong> Only on your iPhone. ${c.app} has no account, so we can't recover it for you.</p>
<p><strong>Restore Premium.</strong> Settings → Restore purchases, signed in with the same Apple Account you bought with. This
also moves Premium to a new iPhone.</p>
<p><strong>Cancel a subscription.</strong> iPhone Settings → your name → Subscriptions → ${c.app}.</p>
<p><strong>The reminder doesn't show.</strong> Check iPhone Settings → Notifications → ${c.app}, and that the reminder is on in ${c.app} → Settings.</p>
<p><strong>Report an AI answer.</strong> Long-press the answer in the Coach, or email ${c.mail}.</p>
<p><strong>Face scan photos on a new iPhone.</strong> Progress photos stay only on the iPhone that took them: they are not
in backups, so they don't move to a new iPhone. The scans' numbers move with an iPhone backup.</p>
<p><strong>Delete everything.</strong> Settings → Delete all data, or delete the app.</p>

<p class="muted">${c.app} is a fitness and wellness app, not medical advice.
<a href="/privacy">Privacy policy</a> · <a href="/terms">Terms of use</a></p>`,
    c.app,
  );
}

const PAGES = { '/privacy': privacy, '/terms': terms, '/support': support };

/** Returns an HTML Response for a public page, or null if the path isn't one. */
export function renderPage(pathname, env) {
  const page = PAGES[pathname.replace(/\/+$/, '') || '/'] ?? (pathname === '/' ? support : null);
  if (!page) return null;
  return new Response(page(env), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'",
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
