import mongoose from "mongoose";
import { Request, Response } from "express";
import { uploadOriginalVideo } from "../config/supabase.config";
import { Videos } from "../models/video.models";
import { processVideoTimeline } from "../service/timelineEngine";
import fs from "fs"
export const editVideo = async (req: Request, res: Response) => {
  //        const videoId = req.params.videoId;
  //    if(!videoId ||  !mongoose.isValidObjectId(videoId) ){
  //     return res.status(400).json({error:"invalid videoId or video Id missing"});
  //    }

  //    const {startTime , endTime } = req.body;

  //    if(!startTime || !endTime) return res.status(400).json({error:"startTime or endTime missing"});
  //      const video = await Videos.findById(videoId);
  //      if(!video){
  //       return res.status(404).json({error:"video not found"});
  //      }
  //     const videoHlsUrl = video.hlsPath;
  //     const videoUrl = video.videoUrl;
  //     const originalFileName = video.originalFileName;
  //  return res.status(200).json({
  //   videoUrl,videoHlsUrl,originalFileName
  //  })
  const videoFile = req.file;
  try {
    if (!videoFile) {
      return res.status(400).json({ error: "video file missing" });
    }
    //  uploading video file over supabase 
      const videoUplaodRespone = await uploadOriginalVideo(videoFile,`${videoFile.originalname}`);
      if(!videoUplaodRespone){
        return res.status(500).json({error:"video not uploaded"});
      }
      // deleting file from loacl storage
      fs.unlinkSync(`./public/temp/${videoFile.filename}`);
      console.log("videoFile is uploaded to supabase successfully with response : ", videoUplaodRespone)
      // getting file back from supabase
       const data = await processVideoTimeline(`${videoFile.originalname}`);
      if(!data){
        return res.status(500).json({error:"video not processed"});
      }     
      return res.status(201).json({message:"video uploaded successfully",data:videoUplaodRespone,supa_response:data})
  } catch (err: any) {
    //  const {startTime , endTime } = req.body;
    //  if(!startTime || !endTime) return res.status(400).json({error:"startTime or endTime missing"});
    //  const uploadResult = await processVideo(videoFile,startTime,endTime);
    //   }
        console.log("error occured in edit controller:,", err);
    throw new Error("Something went wrong while processing the edit request");

  }
};
