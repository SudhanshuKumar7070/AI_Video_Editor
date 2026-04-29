import "dotenv/config";
import {app} from "./app"
import { connectDb } from "./db/connect";
import "./service/videoUploadWorker"


const port = process.env.PORT ||8000;

connectDb().then(()=>{
    app.listen(port,()=>{
        console.log(`Server is running on port ${port}`);
    })
}).catch((err:any)=>{
    console.log(`error in connecting server to databse :: ${err.message}`)
    console.log("error ::", err.code)

})


 

