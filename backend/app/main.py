
import os
import json
import numpy as np
import pandas as pd
import lightgbm

import uvicorn
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from . import schema, inference

# DEFINE FAST API
app = FastAPI(title="Salary Prediction API", description="Predict salary based on job profile", version="1.0.0")

app.add_middleware(CORSMiddleware,
                   allow_origins=["*"], 
                   allow_credentials=True,
                   allow_methods=["*"],
                   allow_headers=["*"])

# LOAD LGBM MODEL
lgbm = lightgbm.Booster(model_file="data/lgbm4.txt")

# LOAD FILE NEEDED
data = pd.read_csv(r'data/final_data.csv', engine = 'c', sep = ',')
JOBS_FILE = r"data/jobs_dict.json"
UMR_SALARY = r'data/salary_data.json'

# ENDPOINT TO GET JOBS VALUES
@app.get(path = '/jobs', response_model = List[str])
def get_jobs():
    with open(file = JOBS_FILE, mode = 'r', encoding='utf-8') as file:   # --> OPEN JSON FILE
        jobs_dict = json.load(file)   
        jobs_values = sorted(set(jobs_dict.values()))     # --> GET ONLY DICT VALUES

        return jobs_values

# ENDPOINT TO GET LOCATION VALUES
@app.get(path = '/location', response_model = List[str])
def get_location():
    return sorted(set(data['location'].tolist()))

# ENDPOINT TO GET CAREER LEVEL
@app.get(path = '/career', response_model = List[str])
def get_career():
    return sorted(set(data['career_level'].tolist()))

# ENDPOINT TO GET INDUSTRY COMPANY
@app.get(path = '/industry', response_model = List[str])
def get_employment():

    industry = sorted(set(data['company_industry'].dropna().tolist()))
    industry = [x for x in industry if x != 'Lainnya']        # --> HAPUS LAINNYA

    return industry

# ENDPOINT TO GET UMR SALARY
@app.get(path = '/location/salary', response_model = Dict[str, int])
def get_salary():

    with open(file = UMR_SALARY, mode = 'r', encoding='utf-8') as file:
        salary_json = json.load(file)

        return salary_json


# STATUS CHECK
@app.get("/")
def health_check():
    return {"status": "OK"}

# INFERENCE ENDPOINT
@app.post("/predict", response_model = schema.PredictResponse)
def predict_salary(request: schema.PredictRequest):

    try:
        # CONVERT JSON INPUT INTO DATAFRAME
        df = pd.DataFrame(pd.DataFrame([item.dict() for item in request.data]))

        # INFERENCE DATA
        preds = inference.inference(df, lgbm)

        # CONVERT NUMPY ARRAY → LIST
        preds = preds.tolist()

        return {"predictions": preds}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 7860))
    uvicorn.run(app, host="0.0.0.0", port=port)