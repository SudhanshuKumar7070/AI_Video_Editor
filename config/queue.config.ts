import redisClient from "./redis.config"
import {Queue} from "bullmq"
import {uploadQueue} from "../utils/names.utils"
// this  queyue is for video upload
export const videoUploadQueue = new Queue(uploadQueue,{
    connection:redisClient,
   defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: "exponential",
      delay: 3000,
    },
    removeOnComplete: true,
    removeOnFail: true,
  }
})

