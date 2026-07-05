# Resume Skill Gap Analyzer

A full-stack app that extracts technical skills from a resume and a job description, then shows exactly what matches, what's missing, and what extra skills you bring — with a match score and a visual breakdown by category.

## How it works

1. Upload a resume (PDF) and paste a job description.
2. The backend extracts text from the PDF and runs both texts through a spaCy `PhraseMatcher` against a curated vocabulary of 60+ technical skills (languages, frameworks, cloud, data/ML, tools).
3. It compares the two skill sets and returns:
   - **Matched** — skills in both
   - **Missing** — skills the JD wants that the resume doesn't mention
   - **Bonus** — skills on the resume beyond what the JD asked for
   - An overall **match score** (`matched / total JD skills`)
4. The frontend renders this as a segmented match meter, a stacked bar chart by skill category, and three tag lists.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | FastAPI, spaCy (`PhraseMatcher`), pypdf |
| Frontend | React (Vite), Recharts |
| Infra | Docker, Docker Compose |

> **Design note:** skill extraction uses a blank spaCy pipeline (tokenizer + vocab only), not the full trained `en_core_web_sm` model. `PhraseMatcher` only needs tokenization, so this keeps the backend image small with no model-download step.

## Project Structure

```
resume-skill-gap-analyzer/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI routes
│   │   ├── extractor.py      # Skill extraction + scoring logic
│   │   └── skills_vocab.py   # Curated skill vocabulary
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Upload form, meter, chart, tag lists
│   │   └── App.css
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml
```

## Running Locally

### With Docker (recommended)

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000/api/health

### Without Docker

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
Copy `.env.example` to `.env` if your backend runs somewhere other than `localhost:8000`.

## API

**POST** `/api/analyze`

| Field | Type | Required |
|---|---|---|
| `resume_file` | PDF file | one of `resume_file` / `resume_text` |
| `resume_text` | string | one of `resume_file` / `resume_text` |
| `jd_text` | string | yes |

Returns:
```json
{
  "score": 66.7,
  "matched": [{"skill": "python", "category": "Languages"}],
  "missing": [{"skill": "kubernetes", "category": "Cloud & Infra"}],
  "bonus": [{"skill": "react", "category": "Frontend"}],
  "total_jd_skills": 6,
  "total_resume_skills": 8
}
```

## Roadmap / Ideas

- [ ] Persist analysis history (AWS S3 for PDFs, a small DB for results)
- [ ] Swap the curated vocabulary matcher for a fine-tuned NER model
- [ ] Support `.docx` resumes
- [ ] Add a CI workflow (lint + basic API tests) for a green badge

## Author

**Kavya Kornu**
[LinkedIn](https://linkedin.com/in/kavya-kornu) · [GitHub](https://github.com/kavya-kornu)
