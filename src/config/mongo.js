import mongoose from "mongoose";

export default async function connectMongo(mongoUri) {
  const uri = mongoUri || "mongodb://127.0.0.1:27017/shopping_list";
  await mongoose.connect(uri);
}
