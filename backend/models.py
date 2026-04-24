"""
Pydantic models for request/response validation and MongoDB documents
"""
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime
from bson import ObjectId


class PyObjectId(ObjectId):
    """Custom ObjectId type for Pydantic"""
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

    @classmethod
    def __get_pydantic_json_schema__(cls, field_schema):
        field_schema.update(type="string")


# ============ Authentication Models ============

class UserCreate(BaseModel):
    """Model for user registration"""
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    """Model for user login"""
    email: EmailStr
    password: str


class Token(BaseModel):
    """Model for JWT token response"""
    access_token: str
    token_type: str = "bearer"


class UserInDB(BaseModel):
    """Model for user in database"""
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    name: str
    email: EmailStr
    password_hash: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_login: Optional[datetime] = None
    is_active: bool = True

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}


class UserProfile(BaseModel):
    """Public user profile (no password)"""
    id: str
    name: str
    email: EmailStr
    created_at: datetime
    last_login: Optional[datetime] = None


class UserUpdateProfile(BaseModel):
    """Model for updating user profile (Settings page)"""
    name: Optional[str] = None
    email: Optional[EmailStr] = None


class UserUpdatePassword(BaseModel):
    """Model for changing password (Settings page)"""
    currentPassword: str
    newPassword: str


# ============ Candidate Models ============


class CandidateBase(BaseModel):
    """Base candidate model - supports 7-step profile completion"""
    # User linkage
    user_id: Optional[str] = None
    
    # Basic fields (backward compatibility)
    name: str
    email: EmailStr
    
    # Step 1: Personal Details
    fullName: Optional[str] = None
    dateOfBirth: Optional[str] = None
    gender: Optional[str] = None
    category: Optional[str] = None
    
    # Step 2: Aadhaar KYC
    aadhaarNumber: Optional[str] = None
    aadhaarVerified: bool = False
    kycMethod: Optional[str] = None
    
    # Step 3: Contact Details
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    
    # Step 4: Education Details
    degree: Optional[str] = None
    institution: Optional[str] = None
    field: Optional[str] = None
    graduationYear: Optional[int] = None
    percentage: Optional[float] = None
    education: str = ""  # Keep for backward compatibility
    
    # Step 5: Skills & Languages
    skills: List[str] = []
    parsed_skills: List[str] = []
    interests: List[str] = []
    languages: List[str] = []
    certifications: List[str] = []
    
    # Step 6: Bank Details (for stipend DBT)
    accountHolderName: Optional[str] = None
    accountNumber: Optional[str] = None
    ifscCode: Optional[str] = None
    bankName: Optional[str] = None
    
    # Location preferences
    location_preference: str = ""
    prefer_remote: bool = False
    
    # Resume
    resume_path: Optional[str] = None
    resume_text: Optional[str] = None
    
    # Profile status
    profile_completed: bool = False


class CandidateCreate(CandidateBase):
    """Model for creating a candidate"""
    pass


class CandidateInDB(CandidateBase):
    """Model for candidate in database"""
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}


class CandidateResponse(BaseModel):
    """Response model for candidate"""
    id: str
    message: str


class InternshipBase(BaseModel):
    """Base internship model"""
    title: str
    company: str
    description: str
    required_skills: List[str]
    sector: str
    location: str
    is_remote: bool = False
    duration_months: int
    stipend: int
    is_active: bool = True


class InternshipCreate(InternshipBase):
    """Model for creating an internship"""
    pass


class InternshipInDB(InternshipBase):
    """Model for internship in database"""
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}


class ApplicationBase(BaseModel):
    """Base application model"""
    user_id: str
    candidate_id: str
    internship_id: str
    match_score: float
    matching_skills: List[str] = []
    missing_skills: List[str] = []
    status: str = "applied"  # applied, shortlisted, selected, rejected


class ApplicationCreate(ApplicationBase):
    """Model for creating an application"""
    pass


class ApplicationInDB(ApplicationBase):
    """Model for application in database"""
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    applied_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}


class RecommendationRequest(BaseModel):
    """Request model for getting recommendations"""
    candidate_id: str


class RecommendationItem(BaseModel):
    """Single recommendation item"""
    internship_id: str
    title: str
    company: str
    sector: str
    location: str
    is_remote: bool
    duration_months: int
    stipend: int
    match_score: float
    matching_skills: List[str]
    missing_skills: List[str]


class RecommendationResponse(BaseModel):
    """Response model for recommendations"""
    recommendations: List[RecommendationItem]
    total_internships_evaluated: int


class ResumeParseResponse(BaseModel):
    """Response model for resume parsing"""
    parsed_data: dict


class GapAnalysisResponse(BaseModel):
    """Response model for skills gap analysis"""
    internship_title: str
    matching_skills: List[str]
    missing_skills: List[str]
    match_percentage: float
    recommendations: List[str]


# ============ Dashboard Models ============

class DashboardStats(BaseModel):
    """Dashboard overview statistics"""
    recommended_count: int
    applied_count: int
    skill_match_score: float
    placement_probability: str  # High, Medium, Low


class AIRecommendation(BaseModel):
    """AI recommendation with explanation"""
    internship: RecommendationItem
    explanation: dict  # skill_match, education_match, location_match, success_rate

