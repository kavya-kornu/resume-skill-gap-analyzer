"""
Skill extraction and gap analysis.

Uses spaCy's PhraseMatcher against a curated vocabulary to pull technical
skills out of free text (resume or job description), then computes an
overlap score between the two.
"""

import spacy
from spacy.matcher import PhraseMatcher

from .skills_vocab import flatten_vocab

# A blank pipeline is intentional here: PhraseMatcher only needs
# tokenization + vocab, not the full trained statistical model. This keeps
# the image lightweight and avoids a separate model-download step.
_NLP = spacy.blank("en")
_MATCHER = PhraseMatcher(_NLP.vocab, attr="LOWER")

_SKILL_TO_CATEGORY = {}
for skill, category in flatten_vocab():
    _MATCHER.add(skill, [_NLP.make_doc(skill)])
    _SKILL_TO_CATEGORY[skill] = category


def extract_skills(text: str) -> dict:
    """
    Returns a dict: {skill_name: category} for every skill found in text.
    """
    if not text or not text.strip():
        return {}

    doc = _NLP(text)
    matches = _MATCHER(doc)

    found = {}
    for match_id, start, end in matches:
        span_text = doc[start:end].text.lower()
        # Normalize to the canonical vocab entry
        canonical = _NLP.vocab.strings[match_id]
        found[canonical] = _SKILL_TO_CATEGORY.get(canonical, "Other")

    return found


def analyze(resume_text: str, jd_text: str) -> dict:
    """
    Compares skills found in a resume against skills found in a job
    description and returns matched / missing / bonus skills plus a
    match score.
    """
    resume_skills = extract_skills(resume_text)
    jd_skills = extract_skills(jd_text)

    resume_set = set(resume_skills.keys())
    jd_set = set(jd_skills.keys())

    matched = resume_set & jd_set
    missing = jd_set - resume_set
    bonus = resume_set - jd_set

    score = round((len(matched) / len(jd_set)) * 100, 1) if jd_set else 0.0

    def _to_list(skill_set, source_map):
        return sorted(
            [{"skill": s, "category": source_map.get(s, "Other")} for s in skill_set],
            key=lambda x: (x["category"], x["skill"]),
        )

    return {
        "score": score,
        "matched": _to_list(matched, jd_skills),
        "missing": _to_list(missing, jd_skills),
        "bonus": _to_list(bonus, resume_skills),
        "total_jd_skills": len(jd_set),
        "total_resume_skills": len(resume_set),
    }
