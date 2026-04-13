# Development

## Project Structure

```
sheet-db-service/
├── src/
│   ├── server.ts           # Fastify server entry point
│   ├── config/
│   │   └── env.ts          # Environment variable validation
│   ├── middleware/
│   │   └── auth.ts         # API key authentication
│   ├── repository/
│   │   ├── DataRepository.ts        # Abstract repository interface
│   │   ├── GoogleSheetsRepository.ts # Google Sheets implementation
│   │   └── XLSXRepository.ts        # XLSX file implementation
│   ├── routes/
│   │   └── sheetRoutes.ts  # API endpoint definitions
│   └── utils/
│       ├── cache.ts        # LRU cache utility
│       └── lock.ts         # Row-level locking mechanism
├── tests/
│   └── run-tests.js        # Test suite runner
├── .env.example            # Environment template
├── Dockerfile              # Docker configuration
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
└── README.md               # User documentation
```

## Architecture

### Repository Pattern
The service uses the Repository pattern for data persistence abstraction:
- **DataRepository** — Abstract interface for CRUD operations
- **XLSXRepository** — File-based storage (single-process only)
- **GoogleSheetsRepository** — Cloud-based storage via Google Sheets API

### Caching Layer
- LRU cache implementation for frequently accessed rows
- Reduces load on underlying persistence layer
- Configurable cache size and TTL

### Locking Mechanism
- Row-level locks to prevent concurrent write conflicts
- Ensures data consistency in multi-request scenarios

### Authentication
- API key-based middleware
- Required header: `x-api-key: <API_KEY>`

## Adding a New Repository

To add support for a new persistence layer (e.g., PostgreSQL, MongoDB):

1. Create a new class in `src/repository/`:
   ```typescript
   import { DataRepository } from './DataRepository';
   
   export class MyRepository implements DataRepository {
     async list(sheet: string): Promise<any[]> { /* ... */ }
     async getById(sheet: string, id: string): Promise<any | null> { /* ... */ }
     async create(sheet: string, data: any): Promise<any> { /* ... */ }
     async update(sheet: string, id: string, data: any): Promise<any> { /* ... */ }
     async delete(sheet: string, id: string): Promise<void> { /* ... */ }
   }
   ```

2. Update `src/server.ts` to instantiate your repository based on environment:
   ```typescript
   const repo = process.env.PERSISTENCE === 'my-db'
     ? new MyRepository()
     : /* existing logic */
   ```

3. Update `.env.example` with new environment variables

4. Document the setup process in README.md

## Testing

Run tests with:
```bash
npm test
```

Tests verify:
- API endpoint functionality
- Authentication enforcement
- CRUD operations
- Error handling

All tests require the service to be running on `http://localhost:3000`.

## Performance Considerations

### XLSX Backend
- Single-process only (no horizontal scaling)
- Suitable for development and small deployments
- File I/O is slower than cloud backends

### Google Sheets Backend
- Multi-instance scalable
- API rate limits apply (queries per 100 seconds)
- Caching layer recommended
- Network latency inherent

### Optimization Tips
- Enable caching layer (default enabled)
- Use row-level locks to prevent conflicts
- Keep spreadsheets under 10k rows for optimal performance
- Use indexed columns if your backend supports it

## Debugging

Enable verbose logging by setting:
```env
DEBUG=*
```

Use the Pino logger throughout the codebase:
```typescript
import logger from 'pino';

logger.info('Message', { context: 'details' });
logger.error('Error', error);
```

---

Happy developing! 🚀
