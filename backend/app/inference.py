import pandas as pd
import numpy as np
import json
import re

# =========== PREPROCESSING EDUCATION ================
# MAPPING - ORDINAL ENCODING
EDUCATION_MAP = {"SMA": 0, "SMU/SMK/STM": 0, "Sertifikat Professional": 1, "D3 (Diploma)": 2, "D4 (Diploma)": 2, "Sarjana (S1)": 3, "Diploma Pascasarjana": 4, 
                 "Magister (S2)": 5, "Gelar Professional": 6, "Doktor (S3)": 7}


# FUNCTION TO SCORING AN EDUCATION
def parse_education_level(edu_str):

    # IF MINIMUM EDUCATION IS NOT SPECIFIED
    if not isinstance(edu_str, str) or edu_str.lower().startswith("tidak"):
        return {"edu_min_required": np.nan, 
                "edu_max_required": np.nan,
                "edu_range_width": np.nan,
                "edu_requirement_missing": 1,
                }

    levels = set()

    # SPLIT FOR EACH EDUCATION SPECIFIED ON DATA
    for part in edu_str.split(","):
        part = part.strip()
        if part in EDUCATION_MAP:
            levels.add(EDUCATION_MAP[part])

    # IF EDUCATION SET IS EMPTY
    if len(levels) == 0:
        return {"edu_min_required": np.nan, "edu_max_required": np.nan, "edu_range_width": np.nan, "edu_requirement_missing": 1}

    return {"edu_min_required": min(levels), 
            "edu_max_required": max(levels), 
            "edu_range_width": max(levels) - min(levels), 
            "edu_requirement_missing": 0}


# ======================= PREPROCESSING EXPERIENCE LEVEL =======================
# EXTRACT EXPERIENCE LEVEL
def extract_experience_years(text):

    # IF experience_level IS NULL
    if pd.isna(text): return np.nan

    match = re.search(r"(\d+)", str(text))  # --> FIND ANY NUMBER 
    return int(match.group(1)) if match else 0

# BINNING EXPERIENCE LEVEL  -  KAMI AKAN MEMBINNED EXPERIENCE LEVEL YG LEBIH DARI 5 TAHUN ++. 
def binned_experience_level(number):

    if pd.isna(number) : return np.nan

    # JIKA PENGALAMAN KURANG DARI 6 TAHUN
    if number <= 5:
        return number   # --> MAKA KEMBALIKAN ANGKA ITU
    
    # GABUNGKAN EXPERIENCE LEVEL 6 - 9 TAHUN MENJADI 1 LABEL
    if number < 10:
        return 6    
    
    # PENGALAMAN KERJA 10 - 14 TAHUN
    if number >= 10 and number < 15:
        return 7
    
    # PENGALAMAN KERJA 15 - 19 TAHUN
    if number >= 15 and number < 20:
        return 8
    
    # PENGALAMAN KERJA 20++
    if number >= 20:
        return 9

# ================== PREPROCESSING CAREER LEVEL ========================== 
# ORDINAL ENCODING
CAREER_MAP = {'Lulusan baru/Pengalaman kerja kurang dari 1 tahun' : 0, 
              'Pegawai (non-manajemen & non-supervisor)' : 1,
              'Supervisor/Koordinator' : 2,
              'Manajer/Asisten Manajer' : 3,
              'CEO/GM/Direktur/Manajer Senior' : 4}

# ================= PREPROCESSING EMPLOYMENT TYPE ==========================

EMPLOYMENT_MAP = {'Magang' : 0, 'Temporer' : 1, 'Paruh Waktu' : 2, 'Kontrak' : 3, 'Penuh Waktu' : 4}

# GANDAKAN DATA YG employment_type NYA LEBIH DARI 1 JENIS , LALU PISAHKAN MASING2 JENIS NYA
def explode_employment(data, col_to_explode):

    data = data.copy()

    # SPLIT (JADIKAN LIST)
    data[col_to_explode] = data[col_to_explode].str.split(',')

    # GANDAKAN BARIS YG MEMPUNYAI ISI LIST LEBIH DARI 1 DIDALAM KOLOM employment_type
    data = data.explode(col_to_explode)
    data[col_to_explode] = data[col_to_explode].str.strip()

    return data


# ================= PREPROCESSING JOB TITLE ==========================
# REMOVE USELESS CHARACTERS
def preclean_job_title(title: str) -> str:
    title = title.lower().strip()
    title = re.sub(r"\(.*?\)", "", title)      # remove parentheses
    title = re.sub(r"\b(i|ii|iii|iv|v)\b", "", title)
    title = re.sub(r"\s+", " ", title)
    return title.strip()

# JOB TITLE NAME THAT HAS BEEN NORMALIZED
JOBS_FILE = r"data/jobs_dict.json"
with open(JOBS_FILE, 'r', encoding='utf-8') as file:
    jobs_dict = json.load(file)

# NORMALIZED JOB TITLE . e.g = "Data Science Analyst (Intern)" -> "Data Scientist"
def jobs_mapping(data, jobs_dict = jobs_dict):

    data = data.copy()

    data["job_title_clean"] = data["job_title"].apply(preclean_job_title)
    data["job_title"] = data["job_title_clean"].map(jobs_dict)

    # DROP USELESS COL
    data = data.drop(columns = 'job_title_clean')

    return data



def inference(data, model):

    # PREPROCESS EDUCATION
    edu_features = data["education_level"].apply(parse_education_level).apply(pd.Series)
    data = pd.concat((data, edu_features), axis=1)

    # PREPROCESS EXPERIENCE LEVEL
    data['experience_years'] = data['experience_level'].apply(extract_experience_years)
    data['experience_level'] = data['experience_years'].apply(binned_experience_level)

    # PREPROCESS CAREER LEVEL
    data['career_level'] = data['career_level'].map(CAREER_MAP)

    # PREPROCESS EMPLOYMENT TYPE
    data = explode_employment(data, col_to_explode='employment_type')
    data['employment_type'] = data['employment_type'].map(EMPLOYMENT_MAP)
    data = data.reset_index(drop=True)
    data = jobs_mapping(data)

    # CONVERT OBJECT DATA TYPE INTO CATEGORICAL DATA TYPE
    cat_cols = data.select_dtypes(include='object').columns.tolist()
    data[cat_cols] = data[cat_cols].astype('category')

    # DROP NON SELECTED COLUMNS 
    data = data.drop(columns=['education_level', 'experience_years'])

    # PREDICT MODEL WITH LGBM 
    preds = np.exp(model.predict(data))

    return preds
