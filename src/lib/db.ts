import mongoose from "mongoose";

const g = globalThis as unknown as {
  _mongo?: {
    conn?: typeof mongoose;
    p?: Promise<typeof mongoose>
  }
};

export async function db() {
  const c = (g._mongo ??= {});
  if (c.conn) {
    return c.conn;
  }
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }
  c.p ??= mongoose.connect(uri);
  c.conn = await c.p;
  return c.conn;
}
