import 'dotenv/config';
import app from './app.js';
import { connectToDatabase, closeDatabase } from './config/db.js';

const PORT = Number.parseInt(process.env.PORT || '5000', 10);

async function bootstrap() {
  try {
    // Attempt database connection but don't let it block server startup
    try {
      await connectToDatabase();
    } catch (dbError) {
      console.warn('[DB_WARNING] Starting server without database access due to:', dbError.message);
    }

    const server = app.listen(PORT, () => {
      console.log(`[API] Server listening on port ${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`[API] Received ${signal}. Shutting down...`);
      server.close(async () => {
        try {
          await closeDatabase();
        } catch (err) {
          console.error('[CLEANUP_ERROR]', err);
        }
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[BOOTSTRAP_ERROR]', error);
    process.exit(1);
  }
}

bootstrap();
