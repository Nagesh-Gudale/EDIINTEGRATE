from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import os
import json
import shutil
import uuid
import asyncio

# Import core logic
from src.parsers.edi_parser import parse_generic_edi_to_json
from src.validators.edi_validator import validate_hipaa_structure
from src.analytics.summarizer import generate_summary_from_dict
from src.ai.llm_explainer import explain_validation_errors, generate_autofix_json

app = FastAPI(title="EDI Processor API", description="API for parsing, validating, and explaining EDI files.")

# Add CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

TEMP_DIR = "data/temp"
os.makedirs(TEMP_DIR, exist_ok=True)

def save_temp_file(upload_file: UploadFile):
    file_id = str(uuid.uuid4())
    ext = os.path.splitext(upload_file.filename)[1] or ".txt"
    temp_path = os.path.join(TEMP_DIR, f"{file_id}{ext}")
    
    # Read the content, sanitize (strip leading/trailing whitespace), and save
    content = upload_file.file.read()
    sanitized_content = content.strip()
    
    with open(temp_path, "wb") as buffer:
        buffer.write(sanitized_content)
        
    return temp_path

@app.get("/health")
async def health():
    return {"status": "healthy"}

@app.post("/parse")
async def parse_edi(file: UploadFile = File(...)):
    temp_path = save_temp_file(file)
    try:
        out_json = temp_path + ".json"
        result = await asyncio.to_thread(parse_generic_edi_to_json, temp_path, out_json)
        if not result:
            raise HTTPException(status_code=400, detail="Failed to parse EDI file.")
        return result
    finally:
        if os.path.exists(temp_path): os.remove(temp_path)

@app.post("/validate")
async def validate_edi(file: UploadFile = File(...)):
    temp_path = save_temp_file(file)
    try:
        out_json = temp_path + ".val.json"
        result = await asyncio.to_thread(validate_hipaa_structure, temp_path, out_json)
        return result
    finally:
        if os.path.exists(temp_path): os.remove(temp_path)

@app.post("/summarize")
async def summarize_json(data: dict):
    try:
        result = generate_summary_from_dict(data)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Summary failed: {str(e)}")

@app.post("/analyze-ai")
async def analyze_ai(data: dict):
    """
    Endpoint for heavy AI lifting. Only called when user requests it.
    """
    temp_json = os.path.join(TEMP_DIR, f"val_{uuid.uuid4()}.json")
    try:
        with open(temp_json, 'w', encoding='utf-8') as f:
            json.dump(data, f)
        
        # Run AI tasks
        explanation = await asyncio.to_thread(explain_validation_errors, temp_json)
        suggestions = await asyncio.to_thread(generate_autofix_json, temp_json)
        
        return {
            "ai_explanation": explanation,
            "ai_suggestions": suggestions
        }
    finally:
        if os.path.exists(temp_json): os.remove(temp_json)

@app.post("/process-all")
async def process_all(file: UploadFile = File(...)):
    """
    Refactored to be 'Fast'. Returns Parse + Validation + Summary.
    Does NOT include AI analysis.
    """
    temp_path = save_temp_file(file)
    try:
        # 1. Parse (Run in thread to avoid blocking)
        parse_json_path = temp_path + ".json"
        parsed_data = await asyncio.to_thread(parse_generic_edi_to_json, temp_path, parse_json_path)
        
        # 2. Validate
        val_json_path = temp_path + ".val.json"
        validation_data = await asyncio.to_thread(validate_hipaa_structure, temp_path, val_json_path)
        
        # 3. Summarize
        summary_data = {}
        if parsed_data:
            summary_data = generate_summary_from_dict(parsed_data)
            
        return {
            "filename": file.filename,
            "parsed_data": parsed_data,
            "validation": validation_data,
            "summary": summary_data
        }
    finally:
        if os.path.exists(temp_path): os.remove(temp_path)
        # Cleanup other temp files if they exist
        for ext in [".json", ".val.json"]:
            p = temp_path + ext
            if os.path.exists(p): os.remove(p)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
