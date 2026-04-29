import express  from "express"
import cors from "cors"
import videoRouter from "./routes/video.routes"

export const app= express();

app.use(cors({
    origin:"*"
}))

app.use(express.json())
app.use(express.urlencoded({extended:true}))

// Routes
app.use("/api/videos", videoRouter)
