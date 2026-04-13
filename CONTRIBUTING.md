# Contributing to sheet-db-service

Thank you for your interest in contributing! We welcome contributions from everyone.

## Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/your-username/sheet-db-service.git
   cd sheet-db-service
   ```
3. **Install dependencies:**
   ```bash
   npm install
   ```
4. **Create a branch** for your changes:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development

### Prerequisites
- Node.js 18+
- npm 9+

### Commands
- `npm run dev` — Start development server with ts-node
- `npm run build` — Compile TypeScript
- `npm run lint` — Run ESLint
- `npm run lint:fix` — Auto-fix lint errors
- `npm run format` — Format code with Prettier
- `npm test` — Run smoke tests

### Code Style
- Follow the existing code style (enforced by ESLint and Prettier)
- Run `npm run lint:fix && npm run format` before committing
- Write clear, descriptive commit messages
- Add tests for new features

### Testing
- Ensure the service runs with `npm run dev`
- Run the test suite with `npm test`
- All tests must pass before submitting a PR

## Pull Request Process

1. Update the **README.md** if you've changed behavior or added features
2. Ensure all tests pass: `npm test`
3. Ensure code passes linting: `npm run lint`
4. Push to your fork and open a pull request against `main`
5. Provide a clear description of your changes

## Reporting Bugs

- Use GitHub Issues to report bugs
- Include:
  - Clear description of the issue
  - Steps to reproduce
  - Expected vs. actual behavior
  - Your environment (OS, Node version, etc.)
  - Relevant logs or error messages

## Suggesting Enhancements

- Use GitHub Issues for feature requests
- Explain the use case and benefits
- Provide examples if applicable

## Security

For security vulnerabilities, please see [SECURITY.md](SECURITY.md).

## Code of Conduct

Please note that this project is released with a [Code of Conduct](CODE_OF_CONDUCT.md). By participating in this project you agree to abide by its terms.

---

Thank you for contributing! 🎉
