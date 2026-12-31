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
# Keep localhost available and allow deployed Vercel domains
allowed_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_URL", "").split(",")
    if origin.strip()
]

allowed_origins.extend([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://gamescope-video-game-market-intelli.vercel.app",
])

allowed_origins = list(dict.fromkeys(allowed_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://gamescope-video-game-market-intelligence-fro-git-[a-z0-9-]+-anjum21\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# (Fix CORS for Vercel deployments)
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )


# Allow frontend origins from environment variables and known domains
allowed_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_URL", "").split(",")
    if origin.strip()
]

allowed_origins.extend([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://gamescope-video-game-market-intelli.vercel.app",
])

allowed_origins = list(dict.fromkeys(allowed_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://gamescope-video-game-market-intelligence-fro-git-[a-z0-9-]+-anjum21\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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
    input_data = pd.DataFrame([game.model_dump()])
    prediction = model.predict(input_data)[0]
    return {
        "predicted_global_sales": round(float(prediction), 2),
        "unit": "million",
    }


@app.post("/api/chat")
def chat_with_gamescope(payload: ChatInput):
    if not payload.question.strip():
        raise HTTPException(status_code=400, detail="Please enter a question.")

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
