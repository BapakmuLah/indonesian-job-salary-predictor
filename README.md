# 💼 Indonesian Job Salary Predictor

A machine learning–based web application used to predict estimated salaries for jobs in Indonesia based on users’ professional profiles

## 📺 Live Demo
- Frontend (UI) : [indonesian-job-salary-predictor.vercel.app](https://indonesian-job-salary-predictor.vercel.app/) (Vercel)
- Backend (API) : https://sandking-indonesian-job-salary-predictor.hf.space/docs (Hugging Face Spaces) 

## ✨ Key Features
1. Uses a GBDT Machine Learning model to estimates salary of a job based on a person’s professional background
2. The model is trained using the indonesian_jobs dataset, scraped from JobStreet
3. Predictions are generated using patterns learned from real job market data, ensuring consistent and objective results.
4. Automatically compares predicted salary with regional minimum wage standards to give clear local context.
5. Can be easily integrated into other platforms such as HR systems, career tools, or internal dashboards.
6. No sign-up or login required. Users can get insights immediately without sharing personal sensitive data or uploading CVs.

## 🛠️ Tech Stack
**Backend**
- Python
- FastAPI
- LightGBM
- Pandas
- NumPy
- Matplotlib
- Seaborn

**Frontend**
- HTML5
- CSS3
- Vanilla JavaScript

**Deployment**
- Hugging Face Spaces (Backend)
- Vercel (Frontend)


## 📡 API Endpoints
| Method | Endpoint | Description |
|------|---------|-------------|
| GET | `/` | Health check |
| GET | `/jobs` | Daftar job title |
| GET | `/location` | Daftar lokasi |
| GET | `/career` | Daftar level karir |
| GET | `/industry` | Daftar industri |
| GET | `/location/salary` | Data UMR per kota |
| POST | `/predict` | Prediksi gaji |

## 🔮 Future Roadmap & Business Potential

### 1. B2B API Integration (SaaS)
* **Concept:** Licensing the prediction engine API to HR Tech platforms, Job Portals, and Recruitment Agencies.
* **Value:** Enables third-party platforms to automatically display "Estimated Market Salary" on job postings, increasing their user engagement and transparency.

### 2. Premium Career Insights (Freemium Model)
* **Free Tier:** Basic salary estimation (Current feature).
* **Premium Tier:** Detailed personalized reports, including:
    * **Skill Gap Analysis:** Recommendations on what specific skills to learn to increase salary by 20%.
    * **Negotiation Scripts:** AI-generated scripts to help candidates negotiate based on their real market value.


### 3. Education Affiliate Partnership
* **Concept:** Connecting users with upskilling platforms (e.g., Coursera, Udemy, local bootcamps).
* **Mechanism:** If a user's salary is limited by their education or tech stack, the system recommends specific certified courses to unlock higher salary brackets.
