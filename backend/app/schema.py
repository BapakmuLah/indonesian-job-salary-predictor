
from pydantic import BaseModel
from typing import List, Dict, Optional


class SalaryInput(BaseModel):
    job_title: str
    location: Optional[str] = None
    career_level: str
    experience_level: int
    education_level: str
    employment_type: str
    company_industry: str

class PredictRequest(BaseModel):
    data: List[SalaryInput]


class PredictResponse(BaseModel):
    predictions: List[float]