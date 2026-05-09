import mongoose from "mongoose"

const videoSchema = new mongoose.Schema({
  title:{
type:String
  },
  description:{
    type:String
  },
  videoUrl:{
   type:String
  },
  hlsPath:{
    type:String
  },
 originalFileName:{
    type:String
  }
  
})

export const Videos = mongoose.model("Videos",videoSchema);