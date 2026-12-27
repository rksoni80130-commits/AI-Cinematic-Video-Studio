from __future__ import annotations
import shutil, subprocess, textwrap, uuid
from pathlib import Path
from typing import Literal
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from PIL import Image, ImageDraw, ImageFont
ROOT=Path(__file__).resolve().parent
OUT=ROOT/"renders"; OUT.mkdir(exist_ok=True)
app=FastAPI(title="Cinematic Studio API",version="0.1.0")
# Allow local development plus the current Render frontend and Hostinger's
# temporary hostingersite.com domain. The pattern intentionally matches
# Hostinger's generated subdomain without hard-coding a temporary hostname.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173","http://127.0.0.1:5173"],
    allow_origin_regex=r"https://([a-zA-Z0-9-]+\\.)?(onrender\\.com|hostingersite\\.com)",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
class Scene(BaseModel):
    heading:str=Field(min_length=1,max_length=90)
    narration:str=Field(default="",max_length=500)
    seconds:int=Field(default=5,ge=2,le=15)
class RenderRequest(BaseModel):
    title:str=Field(default="My First Short",min_length=1,max_length=100)
    aspect:Literal["9:16"]="9:16"
    scenes:list[Scene]=Field(min_length=1,max_length=12)
@app.get("/api/health")
def health(): return {"ok":True,"ffmpeg":bool(shutil.which("ffmpeg")),"format":"1080x1920"}
def font(size:int):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf","/Library/Fonts/Arial.ttf","C:/Windows/Fonts/arial.ttf"]:
        if Path(p).exists(): return ImageFont.truetype(p,size)
    return ImageFont.load_default()
def make_card(title,scene,index,total,target):
    w,h=1080,1920; im=Image.new("RGB",(w,h)); px=im.load()
    for y in range(h):
        t=y/h; color=(int(12+18*t),int(24+10*t),int(52+42*t))
        for x in range(w): px[x,y]=color
    d=ImageDraw.Draw(im,"RGBA")
    d.ellipse((650,180,1250,780),fill=(100,90,220,35)); d.ellipse((-220,1250,420,1890),fill=(30,180,190,28))
    d.rounded_rectangle((72,100,1008,1820),radius=42,outline=(255,255,255,38),width=3)
    d.text((110,150),"STORY / SHORTS",font=font(34),fill=(130,220,235)); d.text((110,215),f"{index+1:02d} / {total:02d}",font=font(28),fill=(190,200,220))
    lines=textwrap.wrap(scene.heading,width=19)[:4]; y=610-(len(lines)-1)*55
    for line in lines:
        b=d.textbbox((0,0),line,font=font(76)); d.text(((w-(b[2]-b[0]))/2,y),line,font=font(76),fill=(255,255,255)); y+=112
    y=1120
    for line in textwrap.wrap(scene.narration.strip(),width=30)[:8]:
        b=d.textbbox((0,0),line,font=font(39)); d.text(((w-(b[2]-b[0]))/2,y),line,font=font(39),fill=(215,225,240)); y+=62
    d.text((110,1710),title[:38],font=font(28),fill=(150,175,205)); im.save(target,quality=92)
@app.post("/api/render")
def render(req:RenderRequest):
    if not shutil.which("ffmpeg"): raise HTTPException(503,"FFmpeg is not installed or is not on PATH. Install FFmpeg, restart the backend, and try again.")
    total=sum(s.seconds for s in req.scenes)
    if total>60: raise HTTPException(400,"A Short can be up to 60 seconds. Reduce scene durations.")
    job=uuid.uuid4().hex[:12]; jobdir=OUT/job; jobdir.mkdir(parents=True)
    try:
        clips=[]
        for i,scene in enumerate(req.scenes):
            img=jobdir/f"scene-{i:02d}.png"; make_card(req.title,scene,i,len(req.scenes),img); clip=jobdir/f"clip-{i:02d}.mp4"
            p=subprocess.run(["ffmpeg","-y","-loop","1","-i",str(img),"-t",str(scene.seconds),"-vf","scale=1080:1920,format=yuv420p","-r","30","-c:v","libx264","-preset","ultrafast","-crf","24",str(clip)],capture_output=True,text=True)
            if p.returncode: raise RuntimeError(p.stderr[-1200:])
            clips.append(clip)
        listing=jobdir/"concat.txt"; listing.write_text("".join(f"file '{c.as_posix()}'\\n" for c in clips),encoding="utf-8"); final=OUT/f"{job}.mp4"
        p=subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i",str(listing),"-c","copy","-movflags","+faststart",str(final)],capture_output=True,text=True)
        if p.returncode: raise RuntimeError(p.stderr[-1200:])
        return {"job_id":job,"download_url":f"/api/download/{job}","seconds":total,"resolution":"1080x1920","format":"mp4"}
    except Exception as e: raise HTTPException(500,f"Render failed: {e}")
@app.get("/api/download/{job_id}")
def download(job_id:str):
    path=OUT/f"{job_id}.mp4"
    if not path.exists(): raise HTTPException(404,"Render not found")
    return FileResponse(path,media_type="video/mp4",filename=f"cinematic-short-{job_id}.mp4")
