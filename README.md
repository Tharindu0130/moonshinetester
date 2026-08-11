# NVIDIA Canary-Qwen-2.5B Speech-to-Text PoC

This project is a complete Proof of Concept (PoC) application designed to evaluate the NVIDIA Canary-Qwen-2.5B Speech-to-Text capabilities before integration into the Dentax Dental Management System.

## Project Structure

- `frontend/`: React 19 application built with Vite, TypeScript, and Tailwind CSS.
- `backend/`: Python FastAPI service abstracting the AI model inference.

## Prerequisites

- Node.js 18+
- Python 3.11
- FFmpeg (for audio processing)

## Installation & Running

### Backend

1. Navigate to the backend directory:
   ```bash
   cd speech-test/backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI server:
   ```bash
   python main.py
   ```
   The backend will run on `http://localhost:8000`.

### Frontend

1. Navigate to the frontend directory:
   ```bash
   cd speech-test/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

## API Usage Example

**Check Status**
```bash
curl http://localhost:8000/
```

**Transcribe Audio**
```bash
curl -X POST http://localhost:8000/api/transcribe \
  -H "Content-Type: multipart/form-data" \
  -F "audio=@/path/to/your/audio.wav"
```

## Future Integration with Dentax

The `SpeechRecognizer` class in `backend/services/transcriber.py` acts as an abstraction layer. When transitioning from this PoC to production within Dentax, you only need to modify this specific file to connect to your final deployment environment (e.g., local GPU, NVIDIA NIM, Hugging Face Endpoint). The FastAPI interface will remain identical.
