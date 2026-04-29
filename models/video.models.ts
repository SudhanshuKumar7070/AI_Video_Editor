import mongoose from "mongoose"

const videoSchema = new mongoose.Schema({
  title:{
type:String
  },
  decription:{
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