"""
YouTube Summarizer — fetches transcript and generates
summary, key points, timestamps, and quiz using Groq.
"""

import re
import json
import os
from groq import Groq



GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
client = Groq(api_key=GROQ_API_KEY)


def extract_video_id(url: str) -> str:
    """Extract YouTube video ID from various URL formats."""
    patterns = [
        r"(?:v=|\/)([0-9A-Za-z_-]{11}).*",
        r"(?:youtu\.be\/)([0-9A-Za-z_-]{11})",
        r"(?:embed\/)([0-9A-Za-z_-]{11})",
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    raise ValueError("Invalid YouTube URL. Could not extract video ID.")

def format_time(seconds: float) -> str:
    """Convert seconds to MM:SS format."""
    seconds = int(seconds)
    mins = seconds // 60
    secs = seconds % 60
    return f"{mins:02d}:{secs:02d}"


def get_transcript(video_id: str) -> tuple[str, list]:
    """Fetch transcript using yt-dlp."""
    import yt_dlp
    import re
    import tempfile
    import glob
    import os

    url = f"https://www.youtube.com/watch?v={video_id}"

    with tempfile.TemporaryDirectory() as tmpdir:
        ydl_opts = {
            'writesubtitles': True,
            'writeautomaticsub': True,
            'subtitleslangs': ['en', 'en-US'],
            'subtitlesformat': 'vtt',
            'skip_download': True,
            'outtmpl': os.path.join(tmpdir, '%(id)s'),
            'quiet': True,
            'no_warnings': True,
        }

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([url])

        # Find any subtitle file
        files = (
            glob.glob(os.path.join(tmpdir, "*.vtt")) +
            glob.glob(os.path.join(tmpdir, "*.srt")) +
            glob.glob(os.path.join(tmpdir, "*.srv3"))
        )

        if not files:
            raise ValueError(
                "No captions/subtitles found for this video. "
                "Make sure the video has captions enabled."
            )

        with open(files[0], 'r', encoding='utf-8', errors='ignore') as f:
            raw = f.read()

        # Clean VTT format to plain text
        # Remove WEBVTT header
        raw = re.sub(r'WEBVTT.*?\n\n', '', raw, flags=re.DOTALL)
        # Remove timestamps like 00:00:01.000 --> 00:00:04.000
        raw = re.sub(r'\d{2}:\d{2}:\d{2}\.\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}\.\d{3}.*?\n', '', raw)
        # Remove HTML tags like <c>, </c>, <00:00:01.000>
        raw = re.sub(r'<[^>]+>', '', raw)
        # Remove cue identifiers (lines with only numbers)
        raw = re.sub(r'^\d+$', '', raw, flags=re.MULTILINE)
        # Remove duplicate lines (VTT often repeats lines)
        lines = raw.split('\n')
        seen = set()
        clean_lines = []
        for line in lines:
            line = line.strip()
            if line and line not in seen:
                seen.add(line)
                clean_lines.append(line)

        full_text = ' '.join(clean_lines)

        if not full_text.strip():
            raise ValueError("Captions found but could not extract text.")

        # Build fake segments (no timing info from VTT easily)
        words = full_text.split()
        segments = []
        chunk = 50  # words per segment
        for i in range(0, len(words), chunk):
            segments.append({
                "text": ' '.join(words[i:i+chunk]),
                "start": i * 2.0  # rough estimate
            })

        return full_text, segments


def build_timestamp_chunks(segments: list, chunk_minutes: int = 3) -> list:
    """Group transcript into timestamp chunks."""
    if not segments:
        return []
    
    chunks = []
    chunk_seconds = chunk_minutes * 60
    current_chunk_start = 0
    current_text = []
    
    for seg in segments:
        start = seg["start"]
        if start >= current_chunk_start + chunk_seconds and current_text:
            chunks.append({
                "time": format_time(current_chunk_start),
                "start_seconds": current_chunk_start,
                "text": " ".join(current_text),
            })
            current_chunk_start = start
            current_text = [seg["text"]]
        else:
            current_text.append(seg["text"])
    
    if current_text:
        chunks.append({
            "time": format_time(current_chunk_start),
            "start_seconds": current_chunk_start,
            "text": " ".join(current_text),
        })
    
    return chunks


def summarize(video_url: str) -> dict:
    """
    Main function — fetches transcript and generates:
    - title guess
    - summary
    - key points
    - timestamps with descriptions
    - quiz questions
    """
    # Extract video ID
    video_id = extract_video_id(video_url)
    
    # Get transcript
    full_text, segments = get_transcript(video_id)
    
    if not full_text:
        raise ValueError("No transcript available for this video.")
    
    # Truncate if too long (Groq token limit)
    max_chars = 12000
    truncated = full_text[:max_chars]
    if len(full_text) > max_chars:
        truncated += "... [transcript truncated]"
    
    # Build timestamp chunks
    ts_chunks = build_timestamp_chunks(segments, chunk_minutes=3)
    ts_text = "\n".join([f"[{c['time']}] {c['text'][:200]}..." for c in ts_chunks[:10]])
    
    # Single Groq call to generate everything
    prompt = f"""You are analyzing a YouTube video transcript. Generate a structured analysis.

TRANSCRIPT:
{truncated}

TIMESTAMP CHUNKS (for reference):
{ts_text}

Respond ONLY with valid JSON in this exact format:
{{
  "title": "A descriptive title for this video (max 10 words)",
  "summary": "A comprehensive 3-4 sentence summary of the entire video",
  "key_points": [
    "Key point 1",
    "Key point 2", 
    "Key point 3",
    "Key point 4",
    "Key point 5"
  ],
  "timestamps": [
    {{"time": "00:00", "title": "Short section title", "description": "What happens in this section"}},
    {{"time": "03:00", "title": "Short section title", "description": "What happens in this section"}}
  ],
  "quiz": [
    {{
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 0,
      "explanation": "Why this is the correct answer"
    }},
    {{
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 1,
      "explanation": "Why this is the correct answer"
    }},
    {{
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 2,
      "explanation": "Why this is the correct answer"
    }},
    {{
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 0,
      "explanation": "Why this is the correct answer"
    }}
  ]
}}

Generate timestamps based on the actual timestamp chunks provided. Return ONLY the JSON, no other text."""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=2048,
        temperature=0.3,
    )
    
    raw = response.choices[0].message.content.strip()
    
    # Clean JSON
    raw = re.sub(r'^```json\s*', '', raw)
    raw = re.sub(r'\s*```$', '', raw)
    raw = raw.strip()
    
    result = json.loads(raw)
    result["video_id"] = video_id
    result["transcript_length"] = len(full_text.split())
    result["thumbnail"] = f"https://img.youtube.com/vi/{video_id}/maxresdefault.jpg"
    result["video_url"] = f"https://www.youtube.com/watch?v={video_id}"
    
    return result
