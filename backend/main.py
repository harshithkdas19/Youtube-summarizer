"""
FastAPI server for YouTube Summarizer.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from summarizer import summarize

app = FastAPI(
    title="YouTube Summarizer API",
    description="Summarize any YouTube video with AI",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SummarizeRequest(BaseModel):
    url: str


@app.get("/")
def root():
    return {"message": "YouTube Summarizer API 🎬", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/summarize")
def summarize_endpoint(req: SummarizeRequest):
    """Summarize a YouTube video."""
    if not req.url.strip():
        raise HTTPException(status_code=400, detail="URL cannot be empty.")
    try:
        result = summarize(req.url.strip())
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(
        status_code=500,
        detail=f"Could not fetch transcript. Try a different video. Make sure the video has captions enabled. Error: {str(e)[:200]}"
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
