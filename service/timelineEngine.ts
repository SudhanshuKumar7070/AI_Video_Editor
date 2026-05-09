import { supabaseClient } from "../config/supabase.config";
export  const processVideoTimeline = async(videoUrl:string )=>{
    try {
        
        // download video from supabase

        const {data,error} = await supabaseClient.storage.from("originial_video_file").download(videoUrl);


        if(error) {
            console.log("error in donloading original video from supabase::",error)
            throw new Error(`video download error:${error}`)
        }
         
        console.log("video downloaded--", data);
        return data;

    } catch (error) {
        console.log("error in donloading original video from supabase at processTimeline service::",error);
        return error
    }
}