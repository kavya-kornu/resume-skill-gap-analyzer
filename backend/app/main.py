import io

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader

from .extractor import analyze

app = FastAPI(
    title="Resume Skill Gap Analyzer API",
    description="Extracts and compares technical skills between a resume and a job description.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to your frontend's origin in production
    allow_methods=["*"],
    allow_headers=["*"],
)


def _extract_pdf_text(file_bytes: bytes) -> str:
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Could not read PDF: {exc}")


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/analyze")
async def analyze_resume(
    resume_file: UploadFile | None = File(default=None),
    resume_text: str | None = Form(default=None),
    jd_text: str = Form(...),
):
    """
    Accepts either a resume PDF upload OR raw resume text, plus a job
    description as plain text. Returns matched, missing, and bonus skills
    with an overall match score.
    """
    if resume_file is not None:
        file_bytes = await resume_file.read()
        resume_content = _extract_pdf_text(file_bytes)
    elif resume_text:
        resume_content = resume_text
    else:
        raise HTTPException(
            status_code=400, detail="Provide either resume_file or resume_text."
        )

    if not jd_text.strip():
        raise HTTPException(status_code=400, detail="Job description text is required.")

    result = analyze(resume_content, jd_text)
    return result
