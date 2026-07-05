"""
Curated technical skill vocabulary used for extraction.
Organized by category so the frontend can group results meaningfully.
Add new skills here as plain lowercase strings (multi-word skills are fine,
the PhraseMatcher handles them).
"""

SKILL_VOCAB = {
    "Languages": [
        "python", "java", "javascript", "typescript", "c++", "c", "c#",
        "go", "rust", "sql", "r", "scala", "kotlin", "swift", "php",
    ],
    "Frontend": [
        "react", "angular", "vue", "html", "css", "tailwind", "bootstrap",
        "next.js", "redux", "recharts", "d3.js", "ejs",
    ],
    "Backend": [
        "node.js", "express", "fastapi", "django", "flask", "spring boot",
        "rest api", "graphql", "microservices", "grpc",
    ],
    "Database": [
        "mysql", "postgresql", "mongodb", "oracle", "redis", "sqlite",
        "dynamodb", "cassandra", "elasticsearch",
    ],
    "Cloud & Infra": [
        "aws", "azure", "gcp", "docker", "kubernetes", "terraform",
        "ec2", "s3", "lambda", "ci/cd", "jenkins", "github actions",
        "docker compose",
    ],
    "Data & ML": [
        "pandas", "numpy", "pytorch", "tensorflow", "scikit-learn",
        "spacy", "nlp", "bert", "hugging face", "transformers",
        "generative ai", "agentic ai", "machine learning", "deep learning",
        "opencv", "computer vision", "data warehousing", "etl",
        "informatica",
    ],
    "Tools": [
        "git", "jira", "vs code", "jupyter notebook", "postman",
        "linux", "bash",
    ],
}


def flatten_vocab():
    """Return a flat list of (skill, category) tuples."""
    flat = []
    for category, skills in SKILL_VOCAB.items():
        for skill in skills:
            flat.append((skill, category))
    return flat
