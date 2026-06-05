import os
import yaml
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="AI Architecture Lab API",
    description="Backend API serving parsed lesson content and metadata for complex AI architectures.",
    version="1.0.0"
)

# Configure CORS so the Netlify static frontend can fetch backend data
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins; configure specific domains for production if needed
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Locate the lessons directory relative to this script
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
LESSONS_DIR = os.path.join(BASE_DIR, "lessons")

class LessonPost:
    """Helper to structure parsed frontmatter and content."""
    def __init__(self, metadata, content):
        self.metadata = metadata or {}
        self.content = content or ""
        
    def get(self, key, default=None):
        return self.metadata.get(key, default)

def load_lesson_post(filepath):
    """Parses frontmatter from a markdown file manually using PyYAML."""
    with open(filepath, 'r', encoding='utf-8') as f:
        text = f.read()
    
    if text.strip().startswith('---'):
        # Split by the first two '---' markers
        parts = text.split('---', 2)
        if len(parts) >= 3:
            try:
                metadata = yaml.safe_load(parts[1]) or {}
                content = parts[2].strip()
                return LessonPost(metadata, content)
            except Exception as e:
                print(f"Error parsing YAML frontmatter in {filepath}: {e}")
                
    return LessonPost({}, text.strip())

@app.get("/")
def read_root():
    return {
        "status": "online",
        "message": "Welcome to the AI Architecture Lab API. Visit /api/lessons to get available lessons."
    }

@app.get("/api/lessons")
def get_lessons():
    """Reads all markdown files in the lessons directory and returns their frontmatter metadata."""
    if not os.path.exists(LESSONS_DIR):
        return []
    
    lessons = []
    for filename in os.listdir(LESSONS_DIR):
        if filename.endswith(".md"):
            filepath = os.path.join(LESSONS_DIR, filename)
            try:
                post = load_lesson_post(filepath)
                # Ensure core metadata is present
                lesson_id = post.get("id", filename[:-3])
                lessons.append({
                    "id": lesson_id,
                    "title": post.get("title", "Untitled Lesson"),
                    "subtitle": post.get("subtitle", "")
                })
            except Exception as e:
                print(f"Error loading {filename}: {e}")
                
    return lessons

@app.get("/api/lessons/{lesson_id}")
def get_lesson(lesson_id: str):
    """Retrieves full content and metadata for a specific lesson."""
    filepath = os.path.join(LESSONS_DIR, f"{lesson_id}.md")
    
    # Try looking by exact file name first, otherwise search for frontmatter ID matching
    if not os.path.exists(filepath):
        # Fallback search matching 'id' attribute in frontmatter
        found = False
        if os.path.exists(LESSONS_DIR):
            for filename in os.listdir(LESSONS_DIR):
                if filename.endswith(".md"):
                    fp = os.path.join(LESSONS_DIR, filename)
                    try:
                        post = load_lesson_post(fp)
                        if post.get("id") == lesson_id:
                            filepath = fp
                            found = True
                            break
                    except Exception:
                        continue
        if not found:
            raise HTTPException(status_code=404, detail=f"Lesson '{lesson_id}' not found.")

    try:
        post = load_lesson_post(filepath)
        return {
            "id": post.get("id", lesson_id),
            "title": post.get("title", "Untitled Lesson"),
            "subtitle": post.get("subtitle", ""),
            "animation_type": post.get("animation_type", ""),
            "shapes": post.get("shapes", {}),
            "flops": post.get("flops", {}),
            "breakthroughs": post.get("breakthroughs", []),
            "parameters": post.get("parameters", []),
            "content": post.content
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse lesson: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    # Local developer running mode
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
