from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import shutil

from speech_to_text import transcribe_audio
from llm_engine import get_response
from text_to_speech import generate_speech

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/voice")
async def voice_query(file: UploadFile = File(...)):
    
    audio_path = "input.wav"

    with open(audio_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    text = transcribe_audio(audio_path)

    answer = get_response(text)

    speech_file = generate_speech(answer)

    return {
        "question": text,
        "answer": answer,
        "audio": speech_file
    }