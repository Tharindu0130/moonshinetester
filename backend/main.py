import os
import tempfile
import uuid
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any

from services.transcriber import SpeechRecognizer

app = FastAPI(title="Moonshine Speech-to-Text Test")

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Initializing Moonshine Transcriber...")
recognizer = SpeechRecognizer(mock_mode=False)
    
# Load model on startup
recognizer.load_model()

@app.get("/")
async def root():
    return {"status": "online", "model": recognizer.model_id, "is_loaded": recognizer.is_loaded}

@app.post("/api/transcribe")
async def transcribe_audio(audio: UploadFile = File(...)):
    if not audio.filename:
        raise HTTPException(status_code=400, detail="No audio file provided")
    
    # Save uploaded file temporarily
    file_ext = os.path.splitext(audio.filename)[1] or ".webm"
    temp_filename = f"{uuid.uuid4()}{file_ext}"
    temp_filepath = os.path.join(tempfile.gettempdir(), temp_filename)
    
    try:
        # Write contents to temporary file
        with open(temp_filepath, "wb") as buffer:
            content = await audio.read()
            buffer.write(content)
            
        # Transcribe using the service
        result = recognizer.transcribe(temp_filepath)
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Cleanup temporary file
        if os.path.exists(temp_filepath):
            os.remove(temp_filepath)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
