# LifeSync AI Privacy Policy

Effective date: 2026-12-18

LifeSync AI is a free everyday assistance platform. This policy explains what information is
processed and how it is used.

## Information processed

- Account data: name, email, bcrypt password hash, account state, and authentication token.
- Profile data: contact details, language, accessibility preferences, and privacy preferences.
- Private app data: saved resources, study tasks, wellness check-ins, safety scan history, and
  AI chat history when history saving is enabled.
- Community data: report title, description, category, location, priority, status, tracking code,
  timeline, and reporter name. Community reports are public.
- Technical data: request logs and database health data needed to operate and protect the service.

## How information is used

Information is used to authenticate accounts, provide the requested modules, maintain private
user data, show community reports, and operate the service. LifeSync AI does not sell personal
data or use private account data for advertising.

## Storage and third-party services

The production backend uses Neon PostgreSQL and Render hosting. The frontend is hosted as a
static web application. Authentication tokens are stored in browser local storage or Android
app storage. Passwords are never stored as plaintext.

The public website and backend use Render free hosting. The production database uses Neon
PostgreSQL. If an administrator configures an external OpenAI-compatible API key, submitted chat
messages may be sent to that provider for response generation. The default configuration uses the
free local AI engine and does not send chat messages to an external provider.

Community reports are intentionally public. Do not include phone numbers, addresses, medical
details, account numbers, or another person's private information in a report.

## Choices and controls

- Profile privacy settings can disable saved AI and scam history.
- Users can delete saved resources and clear AI conversation history.
- Users can log out to remove the local access token.
- Android backup is disabled to reduce local token backup exposure.

## Retention and deletion

Account and private app data are retained while the account remains active. Delete account data
through the in-app controls or request removal through the support channel below. Community
reports and public timelines may remain because they are public records.

LifeSync AI currently does not offer an automated account-deletion control. To request account
data deletion, open a support issue and include the account email without including a password,
token, or secret. The operator must verify account ownership before deletion.

## Support

For privacy questions or deletion requests, open an issue at:
`https://github.com/dhathri-252/LifeSync-AI/issues`

Never submit passwords, database URLs, API keys, JWT tokens, or signing credentials in a support
request.
