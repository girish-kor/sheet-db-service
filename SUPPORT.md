# Support

Thank you for using sheet-db-service! Here's how to get help:

## Documentation

- **README.md** — Quick start guide and API reference
- **CONTRIBUTING.md** — Development setup and contribution guidelines
- **SECURITY.md** — Security policy and best practices

## Getting Help

### Common Issues

**Issue:** Service fails to start
- Ensure `.env` file exists and `API_KEY` is set
- For Google Sheets mode, verify `credentials.json` is present
- Check Node.js version (18+ required)

**Issue:** Authentication errors (401)
- Verify the `x-api-key` header is included in requests
- Check that the API key matches the one in `.env`

**Issue:** Google Sheets connection fails
- Ensure the service account has been shared with Edit access to the spreadsheet
- Verify `GOOGLE_SHEET_ID` is correct
- Check that Google Sheets API is enabled in Google Cloud Console

### Reporting Issues

If you encounter a problem:

1. **Check existing issues** on GitHub to see if it's already reported
2. **Provide details:**
   - What you were trying to do
   - What happened
   - What you expected to happen
   - Your environment (OS, Node version, etc.)
   - Relevant error messages or logs
3. **For security issues**, see SECURITY.md

### Community

- Submit questions or ideas via GitHub Discussions
- Check the README for examples and quick start guides

---

We appreciate your patience and feedback!
