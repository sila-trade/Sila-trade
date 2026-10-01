#!/usr/bin/env python3
"""
Encode the hero film's web reels from the seamless-loop frames that brand/blender/sila_assets.py renders
(brand/renders/<job>-work/loop/0001.png ...), the way ameen-ae.com ships its film: one H.264 file that every
browser plays, an AV1 file for devices that decode it smoothly, and a poster for first paint.

  - H.264 High, CRF 20, 24 fps, a keyframe every 2 s, +faststart (the index sits at the front, so playback starts
    while the file is still downloading instead of after it)
  - AV1 (libaom), same frames, about half the size
  - poster: the first frame as JPEG

Usage: encode_reel.py <loop-frames-dir> <out-dir> <name> [width height]
Needs ffmpeg: either on PATH or from the imageio-ffmpeg package (pip install imageio-ffmpeg).
"""
import os, shutil, subprocess, sys

def ffmpeg():
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    import imageio_ffmpeg  # pip install imageio-ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()

def run(args):
    print(" ".join(args[-3:]), flush=True)
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

def main():
    frames, out, name = sys.argv[1:4]
    size = sys.argv[4:6]
    os.makedirs(out, exist_ok=True)
    ff = ffmpeg()
    src = ["-framerate", "24", "-i", os.path.join(frames, "%04d.png")]
    vf = ["-vf", f"scale={size[0]}:{size[1]}:flags=lanczos,format=yuv420p"] if size else ["-vf", "format=yuv420p"]
    common = ["-an", "-r", "24", "-g", "48", "-movflags", "+faststart"]
    run([ff, "-y", *src, *vf, "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "20",
         "-tune", "film", *common, os.path.join(out, f"{name}.mp4")])
    run([ff, "-y", *src, *vf, "-c:v", "libaom-av1", "-crf", "32", "-b:v", "0", "-cpu-used", "6", "-row-mt", "1",
         "-tiles", "2x2", "-threads", "4", *common, os.path.join(out, f"{name}.av1.mp4")])
    run([ff, "-y", "-i", os.path.join(frames, "0001.png"), *(["-vf", f"scale={size[0]}:{size[1]}:flags=lanczos"] if size else []),
         "-q:v", "3", os.path.join(out, f"{name}.jpg")])
    for f in (f"{name}.mp4", f"{name}.av1.mp4", f"{name}.jpg"):
        print(f, os.path.getsize(os.path.join(out, f)) // 1024, "KB")

if __name__ == "__main__":
    main()
