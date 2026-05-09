import { supabase_bucket_name } from "../utils/names.utils";
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import {
  supabase_connection_string,
  supabase_service_key,
} from "../utils/names.utils";

const supa_url = supabase_connection_string;
const supa_service_key = supabase_service_key;

export const supabaseClient = createClient(supa_url, supa_service_key, {
  auth: { persistSession: false },
});

if (!supabaseClient) console.log("error in initialising supabse client");

console.log("supabse client initialised successfully");

export const uploadFile = async (fileData: Buffer, fileName: string) => {
  if (!fileData || !fileName)
    return { error: "fileData or fileName is missing " };

  try {
    const { data, error } = await supabaseClient.storage
      .from(supabase_bucket_name)
      .upload(fileName, fileData,{cacheControl:"3600",upsert:false});
    if (data) {
      console.log("file uploaded succesfully , with data = ", data);
      return data;
    }
    if (error) {
      console.log("error in uploading file ==", error);
    }
  } catch (err: any) {
    throw new Error("error in uploading file at supabase");
  }
};

export  const uploadOriginalVideo = async (file:Express.Multer.File, filePath:string)=>{
  try{
  const fileBuffer = fs.readFileSync(file.path); // diskStorage saves to disk; buffer is undefined, so read from path
    const{data,error} =  await  supabaseClient.storage.from("originial_video_file").upload(filePath,fileBuffer,{cacheControl:"3600",upsert:false});
    if(data){
      console.log("file uploaded succesfully , with data = ", data);
      return data;
    }
    if(error){
      console.log("error in uploading file ==", error);
    }

  }
  catch(err:any){
    console.log("error occured in uploading file to supabase , error= ", err);
    throw new Error("failed to upload original video")
  }
}