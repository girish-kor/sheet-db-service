# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-XX

### Added
- Initial release
- Fastify microservice with XLSX and Google Sheets persistence
- REST API endpoints for CRUD operations
- LRU caching layer for improved performance
- Google Sheets API integration with service account authentication
- XLSX file-based storage option for local development
- Row-level locking mechanism for concurrent write safety
- API key authentication
- Docker support
- Comprehensive test suite
- ESLint and Prettier configuration
- TypeScript support

### Security
- API key-based authentication on all endpoints
- Request validation and error handling
- Credentials and secrets excluded from version control

---

## Future Releases

Planned features and improvements:
- [ ] MySQL/PostgreSQL support
- [ ] GraphQL API
- [ ] WebSocket subscriptions
- [ ] Query filtering and sorting
- [ ] Batch operations
- [ ] Audit logging
