# 🎬 AI YouTube Summarizer

Summarize any YouTube video instantly with AI — get summary, key points, timestamps, and an interactive quiz.

## ✨ Features
- 📋 **Summary** — 3-4 sentence overview of the entire video
- 💡 **Key Points** — 5 main takeaways
- ⏱ **Timestamps** — Clickable sections that jump to the video
- ❓ **Quiz** — 4 questions to test your understanding with explanations

## 🚀 Setup

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
# Add your GROQ_API_KEY in summarizer.py
python main.py               # Runs on http://localhost:8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev                  # Runs on http://localhost:5175
```

## 🔑 Get Groq API Key
Go to 👉 https://console.groq.com — free, no credit card needed.

## 🛠️ Tech Stack
- **Frontend**: React + Vite
- **Backend**: FastAPI (Python)
- **AI**: Groq — Llama 3.3 70B
- **Transcripts**: youtube-transcript-api
