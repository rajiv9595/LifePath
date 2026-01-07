# app.py — FINAL VERSION (Rahu + Ketu always retrograde, verified)

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import swisseph as swe
import os

# ---------------------------
# CONFIG
# ---------------------------
EPHE_PATH = r"C:\Users\RAJIV MEDAPATI\Documents\lifepath\backend\ephe"
swe.set_ephe_path(EPHE_PATH)

# Force Lahiri sidereal mode globally
try:
    swe.set_sid_mode(swe.SIDM_LAHIRI, 0, 0)
except Exception:
    pass


# ---------------------------
# MODELS
# ---------------------------
class ComputeRequest(BaseModel):
    year: int
    month: int
    day: int
    hour: int
    minute: int = 0
    second: int = 0
    tz: str
    lat: float
    lon: float
    planets: Optional[List[str]] = None
    use_topo: Optional[bool] = False
    topo_alt: Optional[float] = 0.0


class BirthDetails(BaseModel):
    year: int
    month: int
    day: int
    hour: int
    minute: int = 0
    second: int = 0
    tz: str
    lat: float
    lon: float
    planets: Optional[List[str]] = None
    use_topo: Optional[bool] = False
    topo_alt: Optional[float] = 0.0


class MatchRequest(BaseModel):
    boy: BirthDetails
    girl: BirthDetails


# ---------------------------
# CONSTANTS (for use in other modules like tables)
# ---------------------------
# Sign lords mapping (used for lucky factors)
SIGN_LORDS = {
    "Aries": "Mars", "Taurus": "Venus", "Gemini": "Mercury",
    "Cancer": "Moon", "Leo": "Sun", "Virgo": "Mercury",
    "Libra": "Venus", "Scorpio": "Mars", "Sagittarius": "Jupiter",
    "Capricorn": "Saturn", "Aquarius": "Saturn", "Pisces": "Jupiter"
}


# Import calculation functions from calculations module
from calculations import compute_chart, compute_match_for_birth_data


# ---------------------------
# FASTAPI APP
# ---------------------------
app = FastAPI(title="Astro Engine (Swiss Ephemeris - Lahiri)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include auth routes
from auth_routes import router as auth_router, get_current_user
from models import User
app.include_router(auth_router)

# OAuth2 scheme for optional authentication
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)

# Include geocoding routes
from geocode import router as geocode_router
app.include_router(geocode_router)

# Import database models to create tables
from models import Base, User, ChartData
from database import engine

# Import table-related modules
from tables import compute_lucky_factors

# Create tables (run once or use Alembic for migrations)
@app.on_event("startup")
def create_tables():
    Base.metadata.create_all(bind=engine)


def get_current_user_optional(
    token: Optional[str] = Depends(oauth2_scheme),
    db: Optional[Any] = None
) -> Optional[User]:
    """Get current user if token is provided, otherwise return None."""
    if not token:
        return None
    
    try:
        from jose import JWTError, jwt
        from auth import SECRET_KEY, ALGORITHM
        from database import get_db
        from auth_routes import get_user_by_email
        
        # Get database session
        db_gen = get_db()
        db = next(db_gen)
        
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            email: Optional[str] = payload.get("sub")
            if email:
                user = get_user_by_email(db, email=email)
                return user
        except JWTError:
            pass
        finally:
            db.close()
    except Exception:
        pass
    
    return None


@app.post("/compute")
def compute(
    req: ComputeRequest,
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    # Use the calculations module to compute the complete chart
    chart_data = compute_chart(
        year=req.year,
        month=req.month,
        day=req.day,
        hour=req.hour,
        minute=req.minute,
        second=req.second,
        tz=req.tz,
        lat=req.lat,
        lon=req.lon,
        planets=req.planets,
        topo_alt=req.topo_alt or 0.0
    )

    # Evaluate yogas using rulesets - ONLY for authenticated users
    yogas = []
    if current_user is not None:
        # User is authenticated, compute yogas
        ruleset_dir = os.path.join(os.path.dirname(__file__), "rulesets")
        try:
            from yoga_evaluator import evaluate_all_yogas
            yogas = evaluate_all_yogas(
                ruleset_dir, 
                chart_data["planets"], 
                chart_data["whole_sign_houses"], 
                chart_data["asc_sign"]
            )
        except Exception as e:
            print(f"Error evaluating yogas: {e}")
            import traceback
            traceback.print_exc()
    # If user is not authenticated, yogas will be empty array

    # Compute Lucky Factors
    lagna_lord = SIGN_LORDS.get(chart_data["asc_sign"], "")
    lucky_factors_data = compute_lucky_factors(
        asc_sign=chart_data["asc_sign"],
        moon_sign=chart_data.get("moon_sign") or "",
        lagna_lord=lagna_lord
    )

    # Return response with all computed data
    return {
        "request": req.dict(),
        "jd_ut": chart_data["jd_ut"],
        "utc_at_birth": chart_data["utc_at_birth"],
        "ayanamsha_deg": chart_data["ayanamsha_deg"],
        "planets": chart_data["planets"],
        "ascendant": chart_data["ascendant"],
        "whole_sign_houses": chart_data["whole_sign_houses"],
        "d9": chart_data["d9"],
        "d10": chart_data.get("d10", {}),
        "vimshottari": chart_data["vimshottari"],
        "nakshatra_of_moon": chart_data["nakshatra_of_moon"],
        "karana": chart_data["karana"],
        "moon_sign": chart_data["moon_sign"],
        "yogas": yogas,
        "lucky_factors": lucky_factors_data
    }


@app.post("/match")
def match(req: MatchRequest):
    boy_params = {
        "year": req.boy.year,
        "month": req.boy.month,
        "day": req.boy.day,
        "hour": req.boy.hour,
        "minute": req.boy.minute,
        "second": req.boy.second,
        "tz": req.boy.tz,
        "lat": req.boy.lat,
        "lon": req.boy.lon,
        "planets": req.boy.planets,
        "topo_alt": req.boy.topo_alt or 0.0,
    }
    girl_params = {
        "year": req.girl.year,
        "month": req.girl.month,
        "day": req.girl.day,
        "hour": req.girl.hour,
        "minute": req.girl.minute,
        "second": req.girl.second,
        "tz": req.girl.tz,
        "lat": req.girl.lat,
        "lon": req.girl.lon,
        "planets": req.girl.planets,
        "topo_alt": req.girl.topo_alt or 0.0,
    }

    result = compute_match_for_birth_data(boy_params, girl_params)
    return {
        "ashta_koota": result["ashta_koota"],
        "boy": {
            "moon_sign": result["boy"].get("moon_sign"),
            "nakshatra_of_moon": result["boy"].get("nakshatra_of_moon"),
        },
        "girl": {
            "moon_sign": result["girl"].get("moon_sign"),
            "nakshatra_of_moon": result["girl"].get("nakshatra_of_moon"),
        },
    }
