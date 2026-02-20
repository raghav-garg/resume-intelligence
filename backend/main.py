from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

import pdfplumber
import docx
from io import BytesIO
import json
import re

from openai import OpenAI

# ============================================================
# Initialize OpenAI client
# ============================================================
import os

client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY")
)

app = FastAPI()

# ============================================================
# CORS
# ============================================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================
# Health Check
# ============================================================
@app.get("/")
def health_check():
    return {"status": "Resume Roast API running 🚀"}


# ============================================================
# Extract Resume Text
# ============================================================
def extract_text_from_resume(file_content, filename):

    text = ""

    if filename.endswith(".pdf"):
        with pdfplumber.open(BytesIO(file_content)) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""

    elif filename.endswith(".docx"):
        doc = docx.Document(BytesIO(file_content))
        for para in doc.paragraphs:
            text += para.text + "\n"

    else:
        return None

    return text


# ============================================================
# Seniority Mapping
# ============================================================
LEVEL_MAP = {
    "Junior": 1,
    "Mid": 2,
    "Senior": 3,
    "Staff": 4,
    "Principal": 5
}


# ============================================================
# Under-Signaling Engine (Truncated OK)
# ============================================================
def generate_signaling_analysis(resume_text: str):

    prompt = f"""
You are a senior FAANG hiring manager.

Estimate total years of experience.
Classify resume signal level: Junior / Mid / Senior / Staff / Principal.

Return JSON:
{{
  "experience_years": number,
  "signal_level": "Junior/Mid/Senior/Staff/Principal",
  "confidence": number,
  "reasoning": "short explanation"
}}

RESUME:
{resume_text[:5000]}
"""

    try:
        response = client.chat.completions.create(
            model="gpt-4.1-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
            response_format={"type": "json_object"}
        )

        data = json.loads(response.choices[0].message.content)

        experience_years = float(data.get("experience_years", 0))
        signal_level = data.get("signal_level", "Mid")

        if experience_years <= 2:
            expected = "Junior"
        elif experience_years <= 4:
            expected = "Mid"
        elif experience_years <= 7:
            expected = "Senior"
        elif experience_years <= 10:
            expected = "Staff"
        else:
            expected = "Principal"

        signal_score = LEVEL_MAP.get(signal_level, 2)
        expected_score = LEVEL_MAP.get(expected, 2)
        gap = signal_score - expected_score

        verdict = (
            "Under-signaling" if gap < 0 else
            "Over-signaling" if gap > 0 else
            "Well-aligned"
        )

        return {
            "experience_years": experience_years,
            "expected_level": expected,
            "signal_level": signal_level,
            "gap": gap,
            "verdict": verdict,
            "confidence": data.get("confidence", 70),
            "explanation": data.get("reasoning", "")
        }

    except Exception:
        return {
            "experience_years": 0,
            "expected_level": "Unknown",
            "signal_level": "Unknown",
            "gap": 0,
            "verdict": "Unavailable",
            "confidence": 0,
            "explanation": "Unable to compute signaling analysis."
        }


# ============================================================
# Red Flag Detection (Truncated OK)
# ============================================================
def generate_red_flags(resume_text: str):

    prompt = f"""
Identify 3-5 recruiter red flags.
Return JSON:
{{ "red_flags": ["string"] }}

RESUME:
{resume_text[:5000]}
"""

    try:
        response = client.chat.completions.create(
            model="gpt-4.1-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            response_format={"type": "json_object"}
        )

        data = json.loads(response.choices[0].message.content)
        return data.get("red_flags", [])[:5]

    except Exception:
        return [
            "Limited quantified business impact in recent roles.",
            "Leadership ownership not clearly demonstrated.",
            "Resume may under-signal architectural scope."
        ]


# ============================================================
# Elite Benchmark (Truncated OK)
# ============================================================
def generate_elite_benchmark(resume_text: str):

    prompt = f"""
Compare candidate to Top 1% engineers in similar experience band.

Return JSON:
{{
  "experience_band": "string",
  "benchmark_profile": ["string"],
  "candidate_profile_summary": ["string"],
  "gap_level": "Low / Moderate / Significant",
  "gap_analysis": "string",
  "action_plan": ["string"]
}}

RESUME:
{resume_text[:5000]}
"""

    try:
        response = client.chat.completions.create(
            model="gpt-4.1-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            response_format={"type": "json_object"}
        )

        return json.loads(response.choices[0].message.content)

    except Exception:
        return {
            "experience_band": "Unknown",
            "benchmark_profile": [],
            "candidate_profile_summary": [],
            "gap_level": "Moderate",
            "gap_analysis": "Unable to compute benchmark.",
            "action_plan": []
        }


# ============================================================
# CORE ROAST ENGINE (FULL TEXT — DO NOT TRUNCATE)
# ============================================================
def roast_resume(resume_text: str):

    prompt = f"""
You are a senior FAANG hiring manager evaluating resumes.

IMPORTANT:
- Always provide exactly 3 improvement areas.
- Even strong resumes must have improvement suggestions.
- Return ONLY JSON.

SCORING RUBRIC:
1. Impact Metrics (0–25)
2. Technical Depth (0–20)
3. Leadership & Ownership (0–15)
4. Career Progression (0–10)
5. ATS Optimization (0–10)
6. Resume Clarity (0–10)
7. Projects & Innovation (0–10)

Return JSON:
{{
  "dimension_scores": {{
    "impact_metrics": number,
    "technical_depth": number,
    "leadership_ownership": number,
    "career_progression": number,
    "ats_optimization": number,
    "resume_clarity": number,
    "projects_innovation": number
  }},
  "hireability_score": number,
  "hireability_label": string,
  "top_rejection_triggers": [strings],
  "ats_risks": [strings],
  "rewrite_suggestions": [
    {{ "original": string, "rewrite": string }}
  ],
  "seniority_level": string,
  "promotion_readiness": string,
  "improvement_areas": ["string","string","string"]
}}

RESUME:
{resume_text}
"""

    response = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2,
        response_format={"type": "json_object"}
    )

    parsed_json = json.loads(response.choices[0].message.content)

    scores = parsed_json.get("dimension_scores", {})
    parsed_json["hireability_score"] = sum(scores.values())

    if "improvement_areas" not in parsed_json:
        parsed_json["improvement_areas"] = [
            "Add stronger quantified impact metrics.",
            "Clarify leadership ownership and scope.",
            "Improve ATS keyword alignment."
        ]

    # Add extra engines (without affecting score)
    parsed_json["signaling_analysis"] = generate_signaling_analysis(resume_text)
    parsed_json["red_flags"] = generate_red_flags(resume_text)
    parsed_json["elite_benchmark"] = generate_elite_benchmark(resume_text)

    parsed_json["attention_analysis"] = {
        "sections": [
            {"name": "Header", "attention": 0.9},
            {"name": "Experience", "attention": 0.85},
            {"name": "Skills", "attention": 0.6},
            {"name": "Projects", "attention": 0.35},
            {"name": "Education", "attention": 0.25}
        ],
        "insights": [
            "Recruiters focus heavily on company brands and job titles.",
            "Projects receive lower attention unless highly impactful.",
            "Skills section should appear higher for visibility.",
            "Education has minimal impact for senior roles."
        ]
    }

    return parsed_json


# ============================================================
# ENDPOINT
# ============================================================
@app.post("/analyze")
async def analyze_resume(file: UploadFile = File(...)):

    content = await file.read()
    text = extract_text_from_resume(content, file.filename)

    if not text:
        return {"error": "Unsupported format"}

    return {
        "filename": file.filename,
        "roast_report": roast_resume(text)
    }


# ============================================================
# ATS ENGINE
# ============================================================

ROLE_CLUSTERS = {
    "Backend Engineer": ["java","spring","node","api","microservices","sql","kafka","redis","aws","docker"],
    "Frontend Engineer": ["react","javascript","html","css","next","redux"],
    "Data Engineer": ["python","sql","spark","etl","airflow","hadoop"]
}

def extract_tokens(text):
    return re.findall(r'\b[a-zA-Z]+\b', text.lower())

def detect_role_llm(resume_text):
    prompt = f"""
Classify primary engineering role.
Return JSON:
{{ "primary_role": "string", "confidence": number }}

RESUME:
{resume_text[:4000]}
"""
    response = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2,
        response_format={"type": "json_object"}
    )
    return json.loads(response.choices[0].message.content)

def generate_ats_report(resume_text):

    tokens = extract_tokens(resume_text)

    length = len(resume_text)
    parseability = 50 if length < 1000 else 75 if length < 3000 else 95

    sections = ["experience", "skills", "education"]
    found = sum(1 for s in sections if s in resume_text.lower())
    structure = int((found / len(sections)) * 100)

    unique_tokens = len(set(tokens))
    density_score = min(int(unique_tokens / 200 * 100), 100)

    role_data = detect_role_llm(resume_text)
    role = role_data.get("primary_role", "Backend Engineer")

    cluster = ROLE_CLUSTERS.get(role, [])
    matches = sum(1 for skill in cluster if skill in tokens)

    role_alignment_score = int((matches / len(cluster)) * 100) if cluster else 50
    missing = [skill for skill in cluster if skill not in tokens][:5]

    ats_score = int(
        parseability * 0.2 +
        structure * 0.2 +
        density_score * 0.1 +
        role_alignment_score * 0.5
    )

    return {
        "ats_score": ats_score,
        "parseability": parseability,
        "structure_score": structure,
        "density_score": density_score,
        "role_detection": role_data,
        "role_alignment_score": role_alignment_score,
        "missing_clusters": missing
    }


@app.post("/ats-scan")
async def ats_scan(file: UploadFile = File(...)):

    content = await file.read()
    text = extract_text_from_resume(content, file.filename)

    if not text:
        return {"error": "Unsupported format"}

    return {
        "filename": file.filename,
        "ats_report": generate_ats_report(text)
    }
