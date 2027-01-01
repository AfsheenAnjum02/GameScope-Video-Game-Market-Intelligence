import os
import traceback
from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from backend.rag import GameScopeRAG


app = FastAPI(
    title="GameScope API",
    description="Video Game Market Intelligence Backend",
    version="1.0.0",
)

# ---------- CORS configuration ----------
allowed_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_URL", "").split(",")
    if origin.strip()
]

allowed_origins.extend([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://gamescope-video-game-market-intelligence-frontend-2liv8e1z1.vercel.app",
    "https://gamescope-video-game-market-intelligence-frontend-4kj32kdyd.vercel.app",
])

allowed_origins = list(dict.fromkeys(allowed_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=(
        r"https://gamescope-video-game-market-intelligence-fro-git-"
        r"[a-z0-9-]+-anjum21\.vercel\.app"
    ),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- Dataset and ML model loading ----------
ROOT_DIR = Path(__file__).resolve().parent.parent

REQUIRED_COLUMNS = {
    "Name",
    "Platform",
    "Genre",
    "Year_of_Release",
    "Publisher",
    "NA_Sales",
    "EU_Sales",
    "JP_Sales",
    "Other_Sales",
    "Global_Sales",
}


def load_data():
    data_folder = ROOT_DIR / "data"

    if not data_folder.exists():
        raise RuntimeError(f"Data folder not found: {data_folder}")

    for csv_path in sorted(data_folder.rglob("*.csv")):
        try:
            columns = set(pd.read_csv(csv_path, nrows=0).columns)
            if REQUIRED_COLUMNS.issubset(columns):
                print(f"Dataset loaded from: {csv_path}")
                return pd.read_csv(csv_path)
        except Exception:
            traceback.print_exc()

    raise RuntimeError(
        f"No CSV with the required columns was found inside: {data_folder}"
    )


def load_model():
    model_folder = ROOT_DIR / "ml_model"

    if not model_folder.exists():
        print(f"ML model folder not found: {model_folder}")
        return None

    model_files = sorted([
        *model_folder.rglob("*.pkl"),
        *model_folder.rglob("*.joblib"),
    ])

    if len(model_files) != 1:
        print(
            "Expected exactly one .pkl or .joblib model file in ml_model/. "
            f"Found: {[str(path) for path in model_files]}"
        )
        return None

    try:
        print(f"Loading ML model from: {model_files[0]}")
        return joblib.load(model_files[0])
    except Exception:
        traceback.print_exc()
        return None


# Load the dataset once when the backend starts.
df = load_data()
model = load_model()

# Load the RAG assistant only when the chat endpoint is first used.
rag_instance = None


def get_rag():
    global rag_instance

    if rag_instance is None:
        rag_instance = GameScopeRAG()

    return rag_instance


# ---------- API routes ----------
@app.get("/")
def home():
    return {"message": "Welcome to GameScope API!", "status": "Running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}


class GameInput(BaseModel):
    Platform: str
    Genre: str
    Year_of_Release: float
    Publisher: str
    Critic_Score: float
    User_Score: float


class ChatInput(BaseModel):
    question: str


@app.get("/api/overview")
def get_overview():
    return {
        "total_games": int(len(df)),
        "total_platforms": int(df["Platform"].nunique()),
        "total_genres": int(df["Genre"].nunique()),
        "total_publishers": int(df["Publisher"].nunique()),
        "total_global_sales": round(float(df["Global_Sales"].sum()), 2),
    }


@app.get("/api/genres")
def get_genres():
    genre_sales = (
        df.groupby("Genre")["Global_Sales"]
        .sum()
        .sort_values(ascending=False)
    )
    return {
        "genres": genre_sales.index.tolist(),
        "sales": genre_sales.round(2).tolist(),
    }


@app.get("/api/platforms")
def get_platforms():
    platform_sales = (
        df.groupby("Platform")["Global_Sales"]
        .sum()
        .sort_values(ascending=False)
    )
    return {
        "platforms": platform_sales.index.tolist(),
        "sales": platform_sales.round(2).tolist(),
    }


@app.get("/api/publishers")
def get_publishers():
    publisher_sales = (
        df.groupby("Publisher")["Global_Sales"]
        .sum()
        .sort_values(ascending=False)
        .head(10)
    )
    return {
        "publishers": publisher_sales.index.tolist(),
        "sales": publisher_sales.round(2).tolist(),
    }


@app.get("/api/trends")
def get_trends():
    yearly_sales = (
        df.groupby("Year_of_Release")["Global_Sales"]
        .sum()
        .sort_index()
    )
    return {
        "years": yearly_sales.index.astype(int).tolist(),
        "sales": yearly_sales.round(2).tolist(),
    }


@app.get("/api/games")
def get_games():
    games = df[
        [
            "Name",
            "Platform",
            "Genre",
            "Year_of_Release",
            "Publisher",
            "Global_Sales",
        ]
    ].head(100)

    return games.fillna("").to_dict(orient="records")


@app.get("/api/regions")
def get_regions():
    regions = {
        "North America": df["NA_Sales"].sum(),
        "Europe": df["EU_Sales"].sum(),
        "Japan": df["JP_Sales"].sum(),
        "Other Regions": df["Other_Sales"].sum(),
    }
    return {
        "regions": list(regions.keys()),
        "sales": [round(float(value), 2) for value in regions.values()],
    }


@app.post("/api/predict")
def predict_sales(game: GameInput):
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="ML model could not be loaded. Check the ml_model folder.",
        )

    input_data = pd.DataFrame([game.model_dump()])

    try:
        prediction = model.predict(input_data)[0]
        return {
            "predicted_global_sales": round(float(prediction), 2),
            "unit": "million",
        }
    except Exception as error:
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {error}",
        )


@app.post("/api/chat")
def chat_with_gamescope(payload: ChatInput):
    if not payload.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter a question.",
        )

    try:
        rag = get_rag()
        return rag.ask(payload.question)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception as error:
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"GameScope AI could not answer right now: {error}",
        )
