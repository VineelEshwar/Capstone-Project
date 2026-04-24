"""
API routes for the PM Internship Recommendation Engine
"""
from fastapi import APIRouter, File, UploadFile, HTTPException, Depends, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import List, Optional
import os
from pathlib import Path
from bson import ObjectId
from datetime import datetime

from models import (
    CandidateCreate, CandidateResponse, RecommendationRequest,
    RecommendationResponse, ResumeParseResponse, GapAnalysisResponse,
    UserCreate, UserLogin, Token, UserProfile, UserUpdateProfile, 
    UserUpdatePassword, DashboardStats, AIRecommendation
)
from database import (
    get_database, USERS_COLLECTION, CANDIDATES_COLLECTION, INTERNSHIPS_COLLECTION,
    APPLICATIONS_COLLECTION
)
from resume_parser import parse_resume, get_skills_by_sector
from recommendation_engine import get_recommendations, calculate_gap_analysis
from auth import (
    get_password_hash, verify_password, create_access_token, get_user_from_token
)
from security import (
    encrypt_sensitive_data, decrypt_sensitive_data, validate_aadhaar,
    validate_ifsc, sanitize_input
)

router = APIRouter()
security = HTTPBearer()

# Create uploads directory
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


# ============ Authentication Helpers ============

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    """
    Dependency to get current authenticated user from JWT token
    """
    token = credentials.credentials
    user_id = get_user_from_token(token)
    
    if user_id is None:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    db = get_database()
    user = await db[USERS_COLLECTION].find_one({"_id": ObjectId(user_id)})
    
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user


# ============ Authentication Routes ============

@router.post("/api/auth/signup", response_model=Token)
async def signup(user_data: UserCreate):
    """
    Create a new user account
    """
    db = get_database()
    users_collection = db[USERS_COLLECTION]
    
    # Check if user already exists
    existing_user = await users_collection.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Hash password and create user
    password_hash = get_password_hash(user_data.password)
    
    user_dict = {
        "name": user_data.name,
        "email": user_data.email,
        "password_hash": password_hash,
        "created_at": datetime.utcnow(),
        "last_login": None,
        "is_active": True
    }
    
    result = await users_collection.insert_one(user_dict)
    user_id = str(result.inserted_id)
    
    # Create access token
    access_token = create_access_token(data={"sub": user_id})
    
    return Token(access_token=access_token)


@router.post("/api/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    """
    Authenticate user and return JWT token
    """
    db = get_database()
    users_collection = db[USERS_COLLECTION]
    
    # Find user by email
    user = await users_collection.find_one({"email": credentials.email})
    if not user:
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    # Verify password
    if not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    # Update last login
    await users_collection.update_one(
        {"_id": user["_id"]},
        {"$set": {"last_login": datetime.utcnow()}}
    )
    
    # Create access token
    access_token = create_access_token(data={"sub": str(user["_id"])})
    
    return Token(access_token=access_token)


@router.get("/api/auth/me", response_model=UserProfile)
async def get_current_user_profile(current_user: dict = Depends(get_current_user)):
    """
    Get current user's profile
    """
    return UserProfile(
        id=str(current_user["_id"]),
        name=current_user["name"],
        email=current_user["email"],
        created_at=current_user["created_at"],
        last_login=current_user.get("last_login")
    )


@router.put("/api/auth/profile", response_model=UserProfile)
async def update_user_profile(
    profile_data: UserUpdateProfile,
    current_user: dict = Depends(get_current_user)
):
    """
    Update user's profile (name and/or email)
    """
    db = get_database()
    users_collection = db[USERS_COLLECTION]
    
    update_fields = {}
    
    # Only update provided fields
    if profile_data.name is not None:
        # Sanitize name input
        sanitized_name = sanitize_input(profile_data.name)
        if not sanitized_name or len(sanitized_name) < 2:
            raise HTTPException(status_code=400, detail="Name must be at least 2 characters")
        update_fields["name"] = sanitized_name
    
    if profile_data.email is not None:
        # Check if email is already taken by another user
        existing_user = await users_collection.find_one({
            "email": profile_data.email,
            "_id": {"$ne": current_user["_id"]}
        })
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already in use")
        update_fields["email"] = profile_data.email
    
    if not update_fields:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    # Update user document
    await users_collection.update_one(
        {"_id": current_user["_id"]},
        {"$set": update_fields}
    )
    
    # Get updated user
    updated_user = await users_collection.find_one({"_id": current_user["_id"]})
    
    return UserProfile(
        id=str(updated_user["_id"]),
        name=updated_user["name"],
        email=updated_user["email"],
        created_at=updated_user["created_at"],
        last_login=updated_user.get("last_login")
    )


@router.put("/api/auth/password")
async def change_password(
    password_data: UserUpdatePassword,
    current_user: dict = Depends(get_current_user)
):
    """
    Change user's password
    """
    db = get_database()
    users_collection = db[USERS_COLLECTION]
    
    # Verify current password
    if not verify_password(password_data.currentPassword, current_user["password_hash"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    
    # Validate new password
    if len(password_data.newPassword) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters")
    
    if password_data.currentPassword == password_data.newPassword:
        raise HTTPException(status_code=400, detail="New password must be different from current password")
    
    # Hash new password
    new_password_hash = get_password_hash(password_data.newPassword)
    
    # Update password
    await users_collection.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"password_hash": new_password_hash}}
    )
    
    return {"message": "Password changed successfully"}


# ============ Dashboard Routes ============

@router.get("/api/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    """
    Get dashboard overview statistics
    """
    db = get_database()
    user_id = str(current_user["_id"])
    
    # Get candidate profile
    candidate = await db[CANDIDATES_COLLECTION].find_one({"user_id": user_id})
    
    if not candidate:
        # Return default stats if no profile
        return DashboardStats(
            recommended_count=0,
            applied_count=0,
            skill_match_score=0.0,
            placement_probability="Low"
        )
    
    # Count applications
    applied_count = await db[APPLICATIONS_COLLECTION].count_documents({"user_id": user_id})
    
    # Get recommendations count
    internships = await db[INTERNSHIPS_COLLECTION].find({"is_active": True}).to_list(length=None)
    recommendations = get_recommendations(candidate, internships, top_n=10)
    recommended_count = len(recommendations)
    
    # Calculate average skill match score
    if recommendations:
        avg_score = sum(r.match_score for r in recommendations) / len(recommendations)
        skill_match_score = min(100, (avg_score / 50) * 100)  # Normalize to percentage
    else:
        skill_match_score = 0.0
    
    # Determine placement probability
    if skill_match_score >= 70:
        placement_probability = "High"
    elif skill_match_score >= 40:
        placement_probability = "Medium"
    else:
        placement_probability = "Low"
    
    return DashboardStats(
        recommended_count=recommended_count,
        applied_count=applied_count,
        skill_match_score=round(skill_match_score, 1),
        placement_probability=placement_probability
    )


@router.get("/api/dashboard/recommendations")
async def get_dashboard_recommendations(current_user: dict = Depends(get_current_user)):
    """
    Get top 3 AI recommendations with explanations
    """
    db = get_database()
    user_id = str(current_user["_id"])
    
    # Get candidate profile
    candidate = await db[CANDIDATES_COLLECTION].find_one({"user_id": user_id})
    
    if not candidate:
        return {"recommendations": []}
    
    # Get recommendations
    internships = await db[INTERNSHIPS_COLLECTION].find({"is_active": True}).to_list(length=None)
    recommendations = get_recommendations(candidate, internships, top_n=3)
    
    # Add explanations
    result = []
    for rec in recommendations:
        all_skills = list(set(candidate.get('skills', []) + candidate.get('parsed_skills', [])))
        total_skills = len(rec.missing_skills) + len(rec.matching_skills)
        
        explanation = {
            "skill_match": f"{len(rec.matching_skills)}/{total_skills} skills matched",
            "education_match": "Matches your education level",
            "location_match": "Preferred location" if rec.location == candidate.get('location_preference') else "Different location",
            "success_rate": "85% of similar candidates got selected"  # Mock data
        }
        
        result.append({
            "internship": rec.dict(),
            "explanation": explanation
        })
    
    return {"recommendations": result}


# ============ Application Routes ============

@router.get("/api/applications")
async def get_user_applications(current_user: dict = Depends(get_current_user)):
    """
    Get all applications for current user
    """
    db = get_database()
    user_id = str(current_user["_id"])
    
    applications = await db[APPLICATIONS_COLLECTION].find({"user_id": user_id}).to_list(length=None)
    
    # Enrich with internship details
    result = []
    for app in applications:
        internship = await db[INTERNSHIPS_COLLECTION].find_one({"_id": ObjectId(app["internship_id"])})
        if internship:
            result.append({
                "id": str(app["_id"]),
                "internship_id": app["internship_id"],  # Include internship_id for frontend tracking
                "internship_title": internship["title"],
                "company": internship["company"],
                "status": app["status"],
                "applied_at": app["applied_at"],
                "match_score": app["match_score"]
            })
    
    return result  # Return list directly for easier frontend processing


@router.post("/api/applications/{internship_id}")
async def apply_to_internship(internship_id: str, current_user: dict = Depends(get_current_user)):
    """
    Apply to an internship
    """
    db = get_database()
    user_id = str(current_user["_id"])
    
    # Get candidate profile
    candidate = await db[CANDIDATES_COLLECTION].find_one({"user_id": user_id})
    if not candidate:
        raise HTTPException(status_code=400, detail="Please complete your profile first")
    
    # Check if already applied
    existing = await db[APPLICATIONS_COLLECTION].find_one({
        "user_id": user_id,
        "internship_id": internship_id
    })
    if existing:
        raise HTTPException(status_code=400, detail="Already applied to this internship")
    
    # Get internship
    internship = await db[INTERNSHIPS_COLLECTION].find_one({"_id": ObjectId(internship_id)})
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found")
    
    # Calculate match
    from recommendation_engine import calculate_match_score
    all_skills = list(set(candidate.get('skills', []) + candidate.get('parsed_skills', [])))
    score, matching, missing = calculate_match_score(
        all_skills,
        candidate.get('interests', []),
        candidate.get('location_preference', ''),
        candidate.get('prefer_remote', False),
        internship
    )
    
    # Create application
    application = {
        "user_id": user_id,
        "candidate_id": str(candidate["_id"]),
        "internship_id": internship_id,
        "match_score": score,
        "matching_skills": matching,
        "missing_skills": missing,
        "status": "applied",
        "applied_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = await db[APPLICATIONS_COLLECTION].insert_one(application)
    
    return {
        "id": str(result.inserted_id),
        "message": "Application submitted successfully"
    }


# ============ Original Routes (Updated with Auth) ============



@router.post("/api/upload-resume", response_model=ResumeParseResponse)
async def upload_resume(file: UploadFile = File(...)):
    """
    Upload and parse a resume file (PDF or DOCX)
    """
    # Validate file type
    allowed_extensions = ['.pdf', '.docx', '.doc']
    file_extension = Path(file.filename).suffix.lower()
    
    if file_extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Allowed: {', '.join(allowed_extensions)}"
        )
    
    # Save file
    file_path = UPLOAD_DIR / file.filename
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    # Parse resume
    try:
        parsed_data = parse_resume(str(file_path))
        return ResumeParseResponse(parsed_data=parsed_data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error parsing resume: {str(e)}")


@router.post("/api/candidates", response_model=CandidateResponse)
async def create_candidate(candidate: CandidateCreate, current_user: dict = Depends(get_current_user)):
    """
    Create or update a candidate profile (requires authentication)
    Encrypts sensitive data (Aadhaar, bank account) and validates inputs
    """
    db = get_database()
    collection = db[CANDIDATES_COLLECTION]
    user_id = str(current_user["_id"])
    
    # Check if candidate profile already exists for this user
    existing = await collection.find_one({"user_id": user_id})
    
    candidate_dict = candidate.dict()
    candidate_dict["user_id"] = user_id  # Link to user account
    candidate_dict["profile_completed"] = True
    
    # Sanitize text inputs
    if candidate_dict.get("fullName"):
        candidate_dict["fullName"] = sanitize_input(candidate_dict["fullName"])
    if candidate_dict.get("address"):
        candidate_dict["address"] = sanitize_input(candidate_dict["address"])
    if candidate_dict.get("city"):
        candidate_dict["city"] = sanitize_input(candidate_dict["city"])
    
    # Validate and encrypt Aadhaar number
    if candidate_dict.get("aadhaarNumber"):
        aadhaar = candidate_dict["aadhaarNumber"].replace(" ", "")
        if not validate_aadhaar(aadhaar):
            raise HTTPException(status_code=400, detail="Invalid Aadhaar number format")
        # Encrypt Aadhaar number before storing
        candidate_dict["aadhaarNumber"] = encrypt_sensitive_data(aadhaar)
    
    # Validate IFSC code
    if candidate_dict.get("ifscCode"):
        ifsc = candidate_dict["ifscCode"].upper()
        if not validate_ifsc(ifsc):
            raise HTTPException(status_code=400, detail="Invalid IFSC code format")
        candidate_dict["ifscCode"] = ifsc
    
    # Encrypt bank account number
    if candidate_dict.get("accountNumber"):
        account_num = candidate_dict["accountNumber"].replace(" ", "")
        if not account_num.isdigit() or len(account_num) < 9 or len(account_num) > 18:
            raise HTTPException(status_code=400, detail="Invalid bank account number")
        # Encrypt account number before storing
        candidate_dict["accountNumber"] = encrypt_sensitive_data(account_num)
    
    # Sanitize bank details
    if candidate_dict.get("accountHolderName"):
        candidate_dict["accountHolderName"] = sanitize_input(candidate_dict["accountHolderName"])
    if candidate_dict.get("bankName"):
        candidate_dict["bankName"] = sanitize_input(candidate_dict["bankName"])
    
    if existing:
        # Update existing candidate
        await collection.update_one(
            {"user_id": user_id},
            {"$set": candidate_dict}
        )
        candidate_id = str(existing["_id"])
        message = "Profile updated successfully"
    else:
        # Create new candidate
        result = await collection.insert_one(candidate_dict)
        candidate_id = str(result.inserted_id)
        message = "Profile created successfully"
    
    return CandidateResponse(id=candidate_id, message=message)



@router.post("/api/recommendations", response_model=RecommendationResponse)
async def get_candidate_recommendations(request: RecommendationRequest):
    """
    Get personalized internship recommendations for a candidate
    """
    db = get_database()
    candidates_collection = db[CANDIDATES_COLLECTION]
    internships_collection = db[INTERNSHIPS_COLLECTION]
    
    # Get candidate
    try:
        candidate = await candidates_collection.find_one({"_id": ObjectId(request.candidate_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid candidate ID")
    
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    # Get all active internships
    internships = await internships_collection.find({"is_active": True}).to_list(length=None)
    
    # Get recommendations
    recommendations = get_recommendations(candidate, internships, top_n=5)
    
    return RecommendationResponse(
        recommendations=recommendations,
        total_internships_evaluated=len(internships)
    )


@router.get("/api/internships")
async def get_all_internships(sector: str = None, location: str = None, remote: bool = None):
    """
    Get all internships with optional filters
    """
    db = get_database()
    collection = db[INTERNSHIPS_COLLECTION]
    
    # Build query
    query = {"is_active": True}
    if sector:
        query["sector"] = sector
    if location:
        query["location"] = location
    if remote is not None:
        query["is_remote"] = remote
    
    internships = await collection.find(query).to_list(length=None)
    
    # Convert ObjectId to string
    for internship in internships:
        internship["_id"] = str(internship["_id"])
    
    return {"internships": internships, "count": len(internships)}


@router.get("/api/gap-analysis/{candidate_id}/{internship_id}", response_model=GapAnalysisResponse)
async def get_gap_analysis(candidate_id: str, internship_id: str):
    """
    Get skills gap analysis between candidate and internship
    """
    db = get_database()
    candidates_collection = db[CANDIDATES_COLLECTION]
    internships_collection = db[INTERNSHIPS_COLLECTION]
    
    # Get candidate and internship
    try:
        candidate = await candidates_collection.find_one({"_id": ObjectId(candidate_id)})
        internship = await internships_collection.find_one({"_id": ObjectId(internship_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid ID format")
    
    if not candidate or not internship:
        raise HTTPException(status_code=404, detail="Candidate or internship not found")
    
    # Merge candidate skills
    all_skills = list(set(
        candidate.get('skills', []) + candidate.get('parsed_skills', [])
    ))
    
    # Calculate gap
    gap_analysis = calculate_gap_analysis(
        candidate_skills=all_skills,
        internship_skills=internship.get('required_skills', [])
    )
    
    return GapAnalysisResponse(
        internship_title=internship['title'],
        matching_skills=gap_analysis['matching_skills'],
        missing_skills=gap_analysis['missing_skills'],
        match_percentage=gap_analysis['match_percentage'],
        recommendations=gap_analysis['recommendations']
    )


@router.get("/api/parsed-resume/{candidate_id}")
async def get_parsed_resume(candidate_id: str):
    """
    Get parsed resume data for a candidate
    """
    db = get_database()
    collection = db[CANDIDATES_COLLECTION]
    
    try:
        candidate = await collection.find_one({"_id": ObjectId(candidate_id)})
    except:
        raise HTTPException(status_code=400, detail="Invalid candidate ID")
    
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    return {
        "parsed_skills": candidate.get('parsed_skills', []),
        "resume_text": candidate.get('resume_text', ''),
        "resume_path": candidate.get('resume_path', '')
    }


@router.get("/api/sectors")
async def get_sectors():
    """
    Get list of all available sectors
    """
    sectors = [
        "Computer Science/IT",
        "Electronics/Electrical Engineering",
        "Mechanical Engineering",
        "Civil Engineering",
        "Business/Management",
        "Commerce/Finance/Accounting",
        "Arts/Humanities/Literature",
        "Design/Fine Arts/Creative",
        "Media/Communication/Journalism",
        "Marketing/Sales/Digital Marketing",
        "Human Resources/Psychology",
        "Operations/Supply Chain/Logistics",
        "Other Engineering/Sciences",
    ]
    return {"sectors": sectors}


@router.get("/api/skills/{sector}")
async def get_sector_skills(sector: str):
    """
    Get skills for a specific sector
    """
    skills = get_skills_by_sector(sector)
    if not skills:
        raise HTTPException(status_code=404, detail="Sector not found")
    
    return {"sector": sector, "skills": skills}


@router.get("/api/health")
async def health_check():
    """
    Health check endpoint
    """
    return {"status": "healthy", "service": "PM Internship Recommendation Engine"}
