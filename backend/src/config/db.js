import { MongoClient, ServerApiVersion } from 'mongodb';

let client = null;
let dbInstance = null;
let isConnected = false;
let connectionPromise = null;

const MONGO_OPTIONS = {
  serverApi: {
    version: ServerApiVersion.v1,
  },
  tls: true,
  tlsAllowInvalidCertificates: false,
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
  socketTimeoutMS: 20000,
};

export async function connectToDatabase() {
  if (isConnected && dbInstance) {
    return dbInstance;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  const dbName = process.env.DB_NAME || 'devprompt';

  if (!uri) {
    throw new Error(
      '[DB] MONGODB_URI is not defined. Please add it to your .env file.'
    );
  }

  connectionPromise = (async () => {
    try {
      client = new MongoClient(uri, MONGO_OPTIONS);
      await client.connect();
      await client.db('admin').command({ ping: 1 });

      dbInstance = client.db(dbName);
      isConnected = true;
      console.log(`[DB] Connected to MongoDB - database: "${dbName}"`);
      return dbInstance;
    } catch (error) {
      client = null;
      dbInstance = null;
      isConnected = false;
      console.error('[DB] Failed to connect to MongoDB:', error.message);
      throw error;
    } finally {
      connectionPromise = null;
    }
  })();

  return connectionPromise;
}

export function getDb() {
  if (!dbInstance) {
    throw new Error(
      '[DB] Database is not initialised. Call connectToDatabase() before using getDb().'
    );
  }

  return dbInstance;
}

export async function closeDatabase() {
  if (client) {
    await client.close();
    client = null;
    dbInstance = null;
    isConnected = false;
    connectionPromise = null;
    console.log('[DB] MongoDB connection closed.');
  }
}
