export const LEGAL_LAST_UPDATED = '2026-12-22';

export const LEGAL_LINKS = [
  {
    key: 'terms-of-service',
    path: '/terms-of-service',
    label: 'Terms of Service',
    shortLabel: 'Terms',
  },
  {
    key: 'terms-and-conditions',
    path: '/terms-and-conditions',
    label: 'Terms & Conditions',
    shortLabel: 'Conditions',
  },
  {
    key: 'privacy-policy',
    path: '/privacy-policy',
    label: 'Privacy Policy',
    shortLabel: 'Privacy',
  },
];

export const LEGAL_DOCUMENTS = {
  'terms-of-service': {
    key: 'terms-of-service',
    path: '/terms-of-service',
    eyebrow: 'LEGAL / TERMS OF SERVICE',
    title: 'Terms of Service',
    seoDescription:
      'Terms governing access to and use of RKGN, the backend architecture generator and in-browser code editor.',
    summary:
      'These Terms of Service govern your access to and use of RKGN, including the template catalog, project wizard, in-browser Monaco editor, AI code iteration, share links, and export tools.',
    lastUpdated: LEGAL_LAST_UPDATED,
    sections: [
      {
        id: 'acceptance',
        title: 'Acceptance of terms',
        paragraphs: [
          'By creating an account, signing in with Google or GitHub, or using any public or authenticated feature of RKGN, you agree to these Terms of Service, our Terms & Conditions, and our Privacy Policy.',
          'If you do not agree with these terms, do not use the service.',
        ],
      },
      {
        id: 'service-description',
        title: 'Service description',
        paragraphs: [
          'RKGN is an AI-assisted backend architecture generator that turns structured specifications (runtime/framework, database engine, and CRUD data models) into multi-file backend repositories.',
        ],
        bullets: [
          'Supported frameworks: Express, NestJS, Django + DRF, Spring Boot, Laravel, and ASP.NET Core.',
          'Supported database engines: MongoDB, PostgreSQL, and MySQL.',
          'Workspace features: starter template catalog, 5-step project wizard, in-browser Monaco IDE, single-file and whole-project Gemini AI edits, blueprint version snapshots, expiring read-only share links, ZIP archive downloads, and GitHub repository export.',
        ],
      },
      {
        id: 'accounts-security',
        title: 'Accounts & security',
        paragraphs: [
          'Authentication supports email and password with 6-digit email verification and password reset codes, as well as Google and GitHub OAuth. Active sessions are maintained via an httpOnly rkgn_session cookie.',
          'You are responsible for keeping your login credentials and any personal access tokens secure, and for all activity performed under your account.',
        ],
      },
      {
        id: 'acceptable-use',
        title: 'Acceptable use',
        paragraphs: [
          'You agree to use RKGN only for lawful software development purposes. You may not:',
        ],
        bullets: [
          'Attempt to bypass authentication, rate limits, daily AI quotas, or access another user’s workspace or share tokens.',
          'Abuse the AI editing endpoints to generate malicious code, spam, or automated high-volume requests.',
          'Upload, store, or transmit unlawful content or secrets belonging to others without authorization.',
          'Interfere with the availability, integrity, or security of RKGN or its underlying infrastructure.',
        ],
      },
      {
        id: 'ai-quotas',
        title: 'AI editing & daily quotas',
        paragraphs: [
          'Single-file and whole-project AI edits are powered by the Google Gemini API and are subject to a daily per-user quota returned by GET /api/ai/usage and displayed in your account settings.',
          'AI-generated code may contain errors, insecure defaults, or outdated patterns. Always review, test, and validate generated code before deploying it to production.',
        ],
      },
      {
        id: 'third-party-services',
        title: 'Third-party services',
        paragraphs: [
          'Optional integrations connect RKGN with third-party services such as Google OAuth, GitHub OAuth and REST APIs, and Google Gemini. Your use of those external services is also governed by their respective terms and privacy policies.',
        ],
      },
      {
        id: 'availability-termination',
        title: 'Availability & termination',
        paragraphs: [
          'We may modify, pause, or discontinue features of RKGN at any time to maintain security, reliability, or cost constraints. We may suspend or terminate accounts that violate these terms.',
          'You may stop using RKGN and export your generated repositories as ZIP archives or GitHub repositories at any time.',
        ],
      },
      {
        id: 'updates-contact',
        title: 'Updates & contact',
        paragraphs: [
          'We may update these Terms of Service as RKGN evolves. Material changes will be reflected by updating the Last Updated date at the top of this page.',
          'Questions or reports regarding these terms can be opened in the public repository issue tracker at https://github.com/omar-abdelrady63/RKGN/issues.',
        ],
      },
    ],
  },
  'terms-and-conditions': {
    key: 'terms-and-conditions',
    path: '/terms-and-conditions',
    eyebrow: 'LEGAL / TERMS & CONDITIONS',
    title: 'Terms & Conditions',
    seoDescription:
      'Licensing, generated code ownership, share links, GitHub PAT handling, disclaimers, and liability terms for RKGN.',
    summary:
      'These Terms & Conditions complement our Terms of Service with detailed rules on code ownership, open-source licensing, read-only sharing, GitHub token handling, warranties, and liability.',
    lastUpdated: LEGAL_LAST_UPDATED,
    sections: [
      {
        id: 'scope',
        title: 'Scope & relationship to Terms of Service',
        paragraphs: [
          'These Terms & Conditions apply alongside the RKGN Terms of Service whenever you scaffold projects, edit generated files, share project previews, or export repositories.',
          'If a conflict arises between general descriptions and the specific provisions in this document regarding ownership, licensing, or liability, these Terms & Conditions control for those topics.',
        ],
      },
      {
        id: 'code-ownership',
        title: 'Ownership of generated code & blueprints',
        paragraphs: [
          'You retain full ownership and control of the specifications, data models, edits, and generated backend repositories you create with RKGN. Generated projects are standard, self-contained repositories with zero vendor lock-in.',
          'You grant RKGN only the limited technical license needed to store, render, version, AI-edit, export, and (when you create a share link) display your project content back to you or your chosen recipients.',
        ],
      },
      {
        id: 'open-source-license',
        title: 'Platform & framework licenses',
        paragraphs: [
          'The RKGN platform source code is distributed under the MIT License at https://github.com/omar-abdelrady63/RKGN.',
          'Generated repositories include boilerplate tailored for third-party ecosystems (such as Express, NestJS, Django, Spring Boot, Laravel, ASP.NET Core, MongoDB, PostgreSQL, and MySQL). Any third-party packages installed by those repositories remain governed by their own open-source licenses.',
        ],
      },
      {
        id: 'shared-links',
        title: 'Expiring read-only share links',
        paragraphs: [
          'When you create a share link (/share/:token), anyone possessing that URL can inspect a read-only view of the generated project until the link expires or is revoked.',
          'Do not store production secrets, API keys, passwords, or private credentials inside project blueprints, model defaults, or environment files that you intend to share.',
        ],
      },
      {
        id: 'github-pat',
        title: 'Encrypted GitHub PAT handling',
        paragraphs: [
          'To push generated code directly to GitHub, you may voluntarily supply a GitHub personal access token (PAT) with repository access. RKGN encrypts your stored token server-side and uses it solely to execute export operations you initiate.',
          'You may disconnect and remove your stored token at any time from Settings. We recommend using fine-grained or minimal-scope tokens and rotating them if you suspect exposure.',
        ],
      },
      {
        id: 'warranty-disclaimer',
        title: 'Disclaimer of warranties',
        paragraphs: [
          'RKGN and all generated code, starter templates, and AI-assisted edits are provided “as is” and “as available,” without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose, non-infringement, or security compliance.',
          'You are responsible for reviewing database schemas, authentication logic, environment configurations, and dependencies before deploying any generated repository.',
        ],
      },
      {
        id: 'limitation-liability',
        title: 'Limitation of liability',
        paragraphs: [
          'To the maximum extent permitted by applicable law, RKGN and its contributors shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of data, revenue, or profits arising from your use of the service or exported code.',
        ],
      },
      {
        id: 'severability',
        title: 'Severability & entire agreement',
        paragraphs: [
          'If any provision of these Terms & Conditions is found unenforceable by a court of competent jurisdiction, the remaining provisions continue in full force and effect.',
          'Together with the Terms of Service and Privacy Policy, these Terms & Conditions constitute the entire agreement between you and RKGN regarding use of the application.',
        ],
      },
    ],
  },
  'privacy-policy': {
    key: 'privacy-policy',
    path: '/privacy-policy',
    eyebrow: 'LEGAL / PRIVACY POLICY',
    title: 'Privacy Policy',
    seoDescription:
      'How RKGN handles account data, cookies, local storage, optional analytics, and third-party processors.',
    summary:
      'This Privacy Policy explains what information RKGN collects, how cookies and browser storage are used, which third-party services process requests, and how you can control optional analytics.',
    lastUpdated: LEGAL_LAST_UPDATED,
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'RKGN collects only the information needed to authenticate your account, store and generate backend projects, enforce AI usage limits, and—only if you opt in—measure aggregate page views.',
          'We do not sell your personal information.',
        ],
      },
      {
        id: 'data-we-collect',
        title: 'Data we collect',
        paragraphs: [
          'Depending on how you use RKGN, we process the following categories of data:',
        ],
        bullets: [
          'Account data: username, email address, hashed password (for email/password sign-up), email verification status, avatar URL, and OAuth provider identifiers (Google or GitHub).',
          'Workspace data: project specifications, frameworks, database choices, data models, file edits, blueprint version snapshots, share link tokens and expiration dates, and daily AI usage counters.',
          'GitHub export credentials: if you connect GitHub export in Settings, your GitHub login and an encrypted copy of your personal access token (never serialized back in API responses).',
          'Optional analytics: page-view telemetry sent to Google Analytics 4 and Vercel Analytics only after you explicitly accept analytics cookies.',
        ],
      },
      {
        id: 'cookies-storage',
        title: 'Cookies & browser storage',
        paragraphs: [
          'RKGN separates strictly necessary authentication and preference storage from optional analytics. Optional analytics scripts are not loaded and do not track page views until you grant consent.',
        ],
        table: {
          headers: ['Key / Cookie', 'Category', 'Purpose', 'Duration'],
          rows: [
            ['rkgn_session', 'Strictly necessary', 'httpOnly, SameSite=Lax JWT cookie that keeps you signed in.', 'Up to 7 days (or JWT_EXPIRES_IN)'],
            ['rkgn_cookie_consent', 'Strictly necessary', 'Stores your cookie consent choice (cookie and localStorage mirror).', '180 days'],
            ['themeMode / editorAutoSave', 'Preference (localStorage)', 'Remembers dark/light theme and Monaco auto-save toggle.', 'Until cleared'],
            ['_ga, _ga_* & Vercel Analytics', 'Analytics (optional)', 'Measures page-view counts and navigation flow to improve RKGN.', 'Only after opt-in; cleared on reject'],
          ],
        },
        showCookieControls: true,
      },
      {
        id: 'third-party-processors',
        title: 'Third-party processors',
        paragraphs: [
          'RKGN relies on specialized third-party providers only for the features that require them:',
        ],
        bullets: [
          'Google OAuth & GitHub OAuth for optional third-party sign-in.',
          'Google Gemini API to process prompts and code context when you trigger AI edits.',
          'GitHub REST API to create repositories and push files when you export a project.',
          'SMTP / Nodemailer for sending email verification and password reset codes.',
          'ImageKit for hosted profile avatar storage where configured.',
          'Sentry for server-side error diagnostics where configured.',
          'Google Analytics 4 and Vercel Analytics for page-view measurement, strictly gated behind your cookie consent.',
        ],
      },
      {
        id: 'security-retention',
        title: 'Security & retention',
        paragraphs: [
          'Passwords are hashed with bcrypt, 6-digit verification codes are HMAC-SHA256 hashed before storage, and GitHub personal access tokens are encrypted before persistence and stripped from JSON serialization.',
          'Session cookies use httpOnly and SameSite=Lax flags (with Secure enabled in production HTTPS). Account and project records are retained while your account remains active or until you delete projects or disconnect integrations.',
        ],
      },
      {
        id: 'your-rights',
        title: 'Your rights & choices',
        paragraphs: [
          'You can review or withdraw optional analytics consent at any time using the Cookie preferences control in the footer, on this page, or in Settings.',
          'You can also update profile details, disconnect your GitHub token in Settings, delete projects from your dashboard, or export your project repositories directly as ZIP archives.',
        ],
      },
      {
        id: 'updates-contact',
        title: 'Policy updates & contact',
        paragraphs: [
          'If our data practices or cookie categories change materially, we will update this Privacy Policy, bump the Last Updated date, and re-prompt for cookie consent when the consent version changes.',
          'For privacy inquiries or data removal requests, open an issue or contact the maintainer via https://github.com/omar-abdelrady63/RKGN.',
        ],
      },
    ],
  },
};
