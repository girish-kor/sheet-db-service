# Security Policy

## Reporting Security Vulnerabilities

If you discover a security vulnerability in sheet-db-service, please **do not** open a public GitHub issue.

Instead, please email security concerns to the project maintainers privately. Include:

- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if available)

We will acknowledge receipt and work with you to verify and resolve the issue.

## Security Best Practices

When using sheet-db-service:

- **Rotate `API_KEY`** before any production deployment
- **Never commit** `.env`, `credentials.json`, or other secrets to version control
- Place the service **behind a reverse proxy** (nginx, caddy) with TLS in production
- Use **strong, random API keys** with sufficient entropy
- Implement **rate limiting** on your reverse proxy
- Regularly **update dependencies** to receive security patches
- For Google Sheets backend, ensure **proper access controls** on shared spreadsheets

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.x     | ✅ Security fixes  |
| < 1.0   | ❌ Not supported   |

---

Thank you for helping keep sheet-db-service secure! 🔒
