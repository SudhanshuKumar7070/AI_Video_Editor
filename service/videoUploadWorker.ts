import {Worker,QueueEvents} from "bullmq"
import redisClient from "../config/redis.config"
import { Videos } from "../models/video.models"
import fs from 'fs'
import { supabase_bucket_name } from "../utils/names.utils"
import { supabaseClient, uploadFile } from "../config/supabase.config"
import { uploadQueue } from "../utils/names.utils"
import { existsSync, mkdirSync, readdirSync, readFileSync } from "fs"
import path from 'path'
import { spawn } from "child_process"

/**
 * Run FFmpeg as a spawned process (no maxBuffer limit).
 * Returns a Promise that resolves when the process exits with code 0,
 * or rejects with the collected stderr on any other exit code.
 */
function runFFmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn("ffmpeg", args, { stdio: ["ignore", "pipe", "pipe"] });

    let stderrChunks: string[] = [];

    // Stream stderr so we can see progress in the console
    proc.stderr.on("data", (chunk: Buffer) => {
      const text = chunk.toString();
      stderrChunks.push(text);
      // Keep only the last 50 lines to avoid unbounded memory growth
      if (stderrChunks.length > 200) stderrChunks = stderrChunks.slice(-100);
    });

    proc.stdout.on("data", () => { /* discard */ });

    proc.on("error", (err) => reject(err));

    proc.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(
          `FFmpeg exited with code ${code}\n${stderrChunks.join("")}`
        ));
      }
    });
  });
}

export const videoTranscoder = new Worker(
   uploadQueue,
  async (job) => {
    const { localVideoPath, lessonId, title,description } = job.data;
    const hlsLocalDir = path.resolve(`public/temp/output/${lessonId}`);
    const remoteFolder = `videos/${lessonId}`;

    // 1. Ensure local HLS directory exists
    if (!existsSync(hlsLocalDir)) mkdirSync(hlsLocalDir, { recursive: true });

    // 2. Build FFmpeg arguments
    const playlistLocal = path.join(hlsLocalDir, "index.m3u8");
    const segmentPattern = path.join(hlsLocalDir, "segment%03d.ts");

    const ffmpegArgs = [
      "-i", localVideoPath,
      // ── Video ──
      "-codec:v", "libx264",
      "-preset", "ultrafast",
      "-threads", "4",
      // Scale down to 720p max height, keep aspect ratio, round to even
      "-vf", "scale=-2:'min(720,ih)'",
      // Cap the bitrate so the muxer doesn't need huge buffers
      "-b:v", "2M",
      "-maxrate", "2.5M",
      "-bufsize", "4M",
      // ── Audio ──
      "-codec:a", "aac",
      "-b:a", "128k",
      // ── HLS ──
      "-hls_time", "10",
      "-hls_playlist_type", "vod",
      "-hls_segment_filename", segmentPattern,
      "-start_number", "0",
      playlistLocal,
    ];

    console.log("video fetched by worker and ready to be transcoded");
    

    // 3. Run FFmpeg — await so the worker properly rejects on failure
    try {
      await runFFmpeg(ffmpegArgs);
    } catch (ffmpegError) {
      console.error("FFmpeg error:", ffmpegError);
      throw ffmpegError;   // let BullMQ retry the job
    }

    console.log("FFmpeg completed successfully");

    // 4. Upload segments to Supabase
    try {
      const segmentFiles = readdirSync(hlsLocalDir).filter((f) =>
        f.endsWith(".ts"),
      );

      for (const segmentName of segmentFiles) {
        const localSegmentPath = path.join(hlsLocalDir, segmentName);

        const segmentData = readFileSync(localSegmentPath);
        console.log("segment data ready -->", segmentName, segmentData.length, "bytes");
        console.log("remote folder =", remoteFolder);

        const supaBaseResponse = await uploadFile(
          segmentData,
          `${remoteFolder}/${segmentName}`,
        );

        console.log("supabase response for", segmentName, "-->", supaBaseResponse);

        if (!supaBaseResponse)
          throw new Error(
            "Something went wrong uploading segment to Supabase",
          );
        console.log("Video segment uploaded:", segmentName);
      }

      // 5. Upload playlist to Supabase
      const playlistData = readFileSync(playlistLocal);
      const remotePlaylistResponse = await uploadFile(
        playlistData,
        `${remoteFolder}/stream.m3u8`,
      );

      if (!remotePlaylistResponse)
        throw new Error("Playlist file not uploaded accurately");
      console.log("Remote playlist uploaded:", remotePlaylistResponse);

      // 6. Get public URL and save metadata
      const { data } = supabaseClient.storage
        .from(supabase_bucket_name)
        .getPublicUrl(`${remoteFolder}/stream.m3u8`);

      const videoUrl = data.publicUrl;
      console.log("public url for video playing ::", videoUrl);

      const newVideo = await Videos.create({
        title,
        description,
        originalFileName: localVideoPath,
        hlsPath: videoUrl,
      });

      if(!newVideo){
        throw new Error("Failed to create video record in database")
      }
      console.log("new video details::",newVideo)
      console.log("Video uploaded with HLS URL:", videoUrl);

      fs.unlinkSync(localVideoPath);
      console.log("Local video deleted");
      console.log("Database record created:", newVideo._id);
    } catch (uploadError) {
      console.error("Upload or database error:", uploadError);
      throw uploadError;
    }
  },
  { connection: redisClient },
);
