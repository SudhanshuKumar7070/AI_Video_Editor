import Redis from "ioredis"
const redisClient = new Redis({
    host:"localhost",
    port:6379,
    maxRetriesPerRequest:null
})
   

redisClient.on("connect",()=>{
    console.log("server connected to redis succssfully");
})
redisClient.on("close",()=>{
    console.log("redis disconnected , connecton cloed");

})

redisClient.on("error",(error:any)=>{
    console.log("error occured during redis connection ==>", error);
})

export default redisClient