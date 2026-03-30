export const databasePromptCatalog = [
  {
    title: 'The "Connection Refused" / Timeout Error',
    description: 'Diagnose database connection failures by checking URI format, host, port, credentials, service availability, and local access rules.',
    category: 'database',
    level: 'Simple',
    whenToUse: ['The app cannot connect to the database', 'Timeout or connection-refused errors block startup'],
    userInputs: ['Connection string', 'Host/port info', 'Error output'],
    expectedOutput: 'The connection blocker and whether the issue is config, credentials, firewall, or service availability.',
    fullText: `[Paste Error Here]

Prompt: My application cannot establish a connection to the database. Check my connection string (URI), host/port settings, and local firewall permissions. Identify if the service is down or if my credentials/database name are incorrect.`,
    unlocked: true,
  },
  {
    title: 'Foreign Key Constraint Violation',
    description: 'Trace failed inserts or updates back to the missing parent record that violates a foreign key relationship.',
    category: 'database',
    level: 'Simple',
    whenToUse: ['Child row insert/update fails', 'Foreign key constraint errors appear on save'],
    userInputs: ['Insert/update query', 'Parent and child table samples', 'Constraint error output'],
    expectedOutput: 'The missing parent ID and the data or query correction needed to satisfy the relationship.',
    fullText: `[Paste Error Here]

Prompt: I’m getting a "Cannot add or update a child row" or "Foreign key constraint fails" error. Look at my insert/update statement and the existing table data to find which ID is missing in the parent table.`,
    unlocked: true,
  },
  {
    title: 'Missing or Null Value in Non-Nullable Column',
    description: 'Find where required data is dropped before insert and fix schema or input mapping issues causing NOT NULL violations.',
    category: 'database',
    level: 'Simple',
    whenToUse: ['A required column receives null unexpectedly', 'Insert/update fails due to NOT NULL constraints'],
    userInputs: ['Schema definition', 'Input payload', 'Query-building code'],
    expectedOutput: 'The field-loss point and the corrected schema or payload mapping.',
    fullText: `[Paste Error Here]

Prompt: I am trying to save data, but getting a "Column 'x' cannot be null" or "NOT NULL constraint failed" error. Review my schema and my input object to see where the data is being dropped before the query.`,
    unlocked: true,
  },
  {
    title: 'Slow Query Execution (Index Missing)',
    description: 'Speed up slow reads by identifying missing indexes and query patterns that force expensive scans.',
    category: 'database',
    level: 'Intermediate',
    whenToUse: ['SELECT or find() queries are too slow', 'Lookups degrade under larger datasets'],
    userInputs: ['Query', 'Table or collection schema', 'Query pattern details'],
    expectedOutput: 'The most useful index candidates and the reason the current query is slow.',
    fullText: `[Paste Error Here]

Prompt: This specific SELECT or find() query is taking too long to return results. Analyze the query structure and suggest which columns need an index to speed up the lookups.`,
    unlocked: false,
  },
  {
    title: 'JSON/BSON Data Type Mismatch',
    description: 'Resolve schema-versus-payload mismatches that cause cast errors or invalid document writes in NoSQL databases.',
    category: 'database',
    level: 'Intermediate',
    whenToUse: ['Document save fails with type mismatch', 'Schema expects one type but the payload sends another'],
    userInputs: ['Schema/model definition', 'Actual payload', 'Error output'],
    expectedOutput: 'The mismatched field and the formatting or schema fix required.',
    fullText: `[Paste Error Here]

Prompt: My NoSQL database is throwing a "Type mismatch" or "Cast error" when I try to save a document. Compare my schema definition with the actual data object I'm sending and fix the formatting.`,
    unlocked: false,
  },
  {
    title: 'Transaction Deadlock',
    description: 'Identify competing transactions that lock the same rows and reorder or redesign them to avoid deadlocks.',
    category: 'database',
    level: 'Intermediate',
    whenToUse: ['Deadlock errors appear under concurrent load', 'Two or more transactions compete for the same records'],
    userInputs: ['Transaction queries', 'Concurrency pattern', 'Deadlock error output'],
    expectedOutput: 'The lock contention pattern and a safer transaction ordering strategy.',
    fullText: `[Paste Error Here]

Prompt: I'm seeing a "Deadlock found when trying to get lock" error. Analyze my concurrent transactions and tell me which operations are competing for the same rows and how to reorder them to avoid the lock.`,
    unlocked: false,
  },
  {
    title: 'Unique Constraint / Duplicate Key Error',
    description: 'Find duplicate-record collisions and decide whether the logic should update existing rows instead of inserting blindly.',
    category: 'database',
    level: 'Intermediate',
    whenToUse: ['Unique constraint errors fire unexpectedly', 'E11000 duplicate key errors appear in MongoDB'],
    userInputs: ['Insert logic', 'Unique index details', 'Conflicting record identifiers'],
    expectedOutput: 'The conflicting record path and whether to dedupe, query first, or switch to upsert logic.',
    fullText: `[Paste Error Here]

Prompt: My "E11000 duplicate key error" or "Unique constraint violation" is triggering even though I thought the data was new. Help me find the existing record or fix my logic to "Upsert" instead of just "Insert."`,
    unlocked: false,
  },
  {
    title: 'Migration/Schema Update Failure',
    description: 'Recover from partial database migrations and restore schema consistency without losing existing data.',
    category: 'database',
    level: 'Advanced',
    whenToUse: ['A migration fails halfway', 'Schema changes leave the database in an inconsistent state'],
    userInputs: ['Migration script', 'Current partial schema state', 'Migration error output'],
    expectedOutput: 'A rollback or repair plan and a safer migration strategy for reruns.',
    fullText: `[Paste Error Here]

Prompt: My database migration failed halfway through, and now the schema is in an inconsistent state. Help me "roll back" manually or fix the migration script so it can run safely without losing existing data.`,
    unlocked: false,
  },
  {
    title: 'Connection Pool Exhaustion',
    description: 'Trace full connection pools back to leaked clients, missing cleanup, or long-running queries that never release resources.',
    category: 'database',
    level: 'Advanced',
    whenToUse: ['Database pool is exhausted', 'Server hangs because too many connections remain open'],
    userInputs: ['Connection-management code', 'Query lifecycle details', 'Pool error output'],
    expectedOutput: 'The source of pool exhaustion and the cleanup or query changes needed to restore healthy pool usage.',
    fullText: `[Paste Error Here]

Prompt: My server is hanging because the database connection pool is full ("Too many connections"). Review my code for unclosed connections or long-running queries that aren't releasing the client back to the pool.`,
    unlocked: false,
  },
  {
    title: 'Data Corruption or Serialization Bug',
    description: 'Determine whether malformed database data came from a bad write path or an incompatible driver/serialization format.',
    category: 'database',
    level: 'Advanced',
    whenToUse: ['Malformed data errors appear on read', 'Unexpected token or parse failures happen on stored records'],
    userInputs: ['Corrupted record sample', 'Write path code', 'Driver/version details'],
    expectedOutput: 'Whether the data is corrupted at rest or misread by the client, plus the likely repair path.',
    fullText: `[Paste Error Here]

Prompt: I’m seeing "Malformed data" or "Unexpected token" errors when reading from the database. Identify if the data was corrupted during a previous write, or if the driver version is incompatible with the data format.`,
    unlocked: false,
  },
];
