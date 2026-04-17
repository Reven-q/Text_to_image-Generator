import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "puter_image_generator";

if (!uri) {
  throw new Error("Missing MONGODB_URI. Add it to your environment variables.");
}

const globalForMongo = globalThis;

let cached = globalForMongo.__mongoConnection;

if (!cached) {
  cached = globalForMongo.__mongoConnection = {
    client: null,
    promise: null
  };
}

export async function getDatabase() {
  if (cached.client) {
    return cached.client.db(dbName);
  }

  if (!cached.promise) {
    const client = new MongoClient(uri);
    cached.promise = client.connect();
  }

  cached.client = await cached.promise;
  return cached.client.db(dbName);
}
