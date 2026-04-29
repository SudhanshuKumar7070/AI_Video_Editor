import mongoose from "mongoose";
import { db_connection_string } from "../utils/names.utils";

export const connectDb = async () => {
  try {
    const conn = await mongoose.connect(db_connection_string);
    console.log(`server connected to databse :: ${conn.connection.host}`);
  } catch (err: any) {
    console.log(`error in connecting server to databse :: ${err.message}`);
    console.log("error ::", err.code);
    throw new Error("Failed to connect to database");
  }
};
