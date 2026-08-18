"""
src/utils.py
Utility helpers, medical styling injection for Streamlit, sample report generators,
and clinical disclaimer constants.
"""

from typing import Dict, Any

MEDICAL_DISCLAIMER_TEXT = (
    "This chatbot provides information based strictly on the uploaded medical report and is not a "
    "substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified "
    "healthcare professional for any health concerns or before making clinical decisions."
)

SAMPLE_MEDICAL_REPORT_TEXT = """METROPOLITAN GENERAL HOSPITAL & CLINICAL LABORATORIES
Department of Pathology and Laboratory Medicine
Patient Name: Johnathan Doe         Age/Sex: 45 / Male          Date of Collection: 2024-10-14
Patient ID: PT-894210              Physician: Dr. Sarah Jenkins, MD  Report Status: FINAL

========================================================================================
COMPLETE BLOOD COUNT (CBC) WITH DIFFERENTIAL
========================================================================================
Test Name                  Result         Reference Range       Units        Status
----------------------------------------------------------------------------------------
White Blood Cell (WBC)     7.4            4.5 - 11.0            x10^3/uL     NORMAL
Red Blood Cell (RBC)       4.82           4.30 - 5.90           x10^6/uL     NORMAL
Hemoglobin (Hgb)           14.2           13.5 - 17.5           g/dL         NORMAL
Hematocrit (Hct)           42.8           38.8 - 50.0           %            NORMAL
Mean Corpuscular Vol (MCV) 88.8           80.0 - 100.0          fL           NORMAL
Platelet Count             245            150 - 450             x10^3/uL     NORMAL
Neutrophils (%)            62.0           40.0 - 70.0           %            NORMAL
Lymphocytes (%)            28.5           20.0 - 40.0           %            NORMAL

========================================================================================
COMPREHENSIVE METABOLIC PANEL (CMP) & LIPID PROFILE
========================================================================================
Test Name                  Result         Reference Range       Units        Status
----------------------------------------------------------------------------------------
Fasting Glucose            118            70 - 99               mg/dL        ELEVATED (HIGH)
Blood Urea Nitrogen (BUN)  16             7 - 20                mg/dL        NORMAL
Creatinine (Serum)         0.95           0.70 - 1.30           mg/dL        NORMAL
eGFR (CKD-EPI)             94             > 60                  mL/min/1.73  NORMAL
Sodium                     140            136 - 145             mmol/L       NORMAL
Potassium                  4.2            3.5 - 5.1             mmol/L       NORMAL
Calcium                    9.4            8.6 - 10.2            mg/dL        NORMAL
Total Bilirubin            0.7            0.2 - 1.2             mg/dL        NORMAL
ALT (SGPT)                 28             7 - 56                U/L          NORMAL
AST (SGOT)                 24             10 - 40               U/L          NORMAL
Total Cholesterol          228            < 200                 mg/dL        HIGH
Triglycerides              175            < 150                 mg/dL        HIGH
HDL Cholesterol (Good)     42             > 40                  mg/dL        NORMAL
LDL Cholesterol (Calculated)151           < 100                 mg/dL        HIGH
Hemoglobin A1c             5.9            < 5.7                 %            PRE-DIABETIC RANGE

========================================================================================
PHYSICIAN CLINICAL IMPRESSION & RECOMMENDATIONS
========================================================================================
1. Fasting blood glucose is mildly elevated at 118 mg/dL with an HbA1c of 5.9%, consistent with impaired fasting glucose (pre-diabetes).
2. Dyslipidemia noted with elevated Total Cholesterol (228 mg/dL), elevated LDL (151 mg/dL), and borderline high Triglycerides (175 mg/dL).
3. Renal and liver function tests remain completely within normal baseline limits. CBC normal.
4. Recommendation: Dietary modification focusing on low-glycemic foods, regular cardiovascular exercise (150 min/week), repeat lipid profile and HbA1c in 3 months.
"""


def get_custom_css() -> str:
    """
    Returns healthcare-themed CSS styling matching the exact hospital dashboard specifications.
    """
    return """
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

    html, body, [class*="css"] {
        font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        color: #0f172a;
    }

    /* Main background gradient: soft white to very light blue/cyan */
    .stApp {
        background: linear-gradient(180deg, #ffffff 0%, #f0f9ff 50%, #e0f2fe 100%);
    }

    /* Top banner card */
    .header-banner {
        background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
        border: 1px solid #e2e8f0;
        border-radius: 16px;
        padding: 24px;
        margin-bottom: 24px;
        box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
        display: flex;
        align-items: center;
        gap: 16px;
    }

    .header-title {
        font-size: 26px;
        font-weight: 700;
        color: #0f172a;
        margin: 0;
    }

    .header-subtitle {
        font-size: 14px;
        color: #64748b;
        margin-top: 4px;
    }

    /* Status card */
    .status-card {
        background: #ffffff;
        border: 1px solid #bae6fd;
        border-radius: 14px;
        padding: 16px 20px;
        margin-bottom: 20px;
        box-shadow: 0 2px 8px rgba(2, 132, 199, 0.06);
    }

    /* Disclaimer box */
    .disclaimer-box {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-left: 4px solid #0284c7;
        border-radius: 8px;
        padding: 12px 16px;
        font-size: 13px;
        color: #475569;
        margin: 16px 0;
    }

    /* Chat bubble styling */
    .user-bubble {
        background: #0284c7;
        color: #ffffff;
        border-radius: 14px 14px 2px 14px;
        padding: 12px 16px;
        margin: 8px 0;
        max-width: 80%;
        margin-left: auto;
        font-size: 14.5px;
        box-shadow: 0 2px 6px rgba(2, 132, 199, 0.15);
    }

    .assistant-bubble {
        background: #ffffff;
        color: #0f172a;
        border: 1px solid #e2e8f0;
        border-radius: 14px 14px 14px 2px;
        padding: 14px 18px;
        margin: 8px 0;
        max-width: 85%;
        margin-right: auto;
        font-size: 14.5px;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
        line-height: 1.6;
    }

    .timestamp-text {
        font-size: 11px;
        color: #94a3b8;
        margin-top: 4px;
    }

    /* Sidebar styling */
    section[data-testid="stSidebar"] {
        background-color: #f8fafc;
        border-right: 1px solid #e2e8f0;
    }

    /* Example prompt pill buttons */
    .prompt-pill {
        background: #f0f9ff;
        border: 1px solid #bae6fd;
        color: #0369a1;
        padding: 6px 14px;
        border-radius: 20px;
        font-size: 13px;
        display: inline-block;
        margin: 4px;
        cursor: pointer;
        transition: all 0.2s ease;
    }
    .prompt-pill:hover {
        background: #e0f2fe;
        border-color: #0284c7;
    }
    </style>
    """
