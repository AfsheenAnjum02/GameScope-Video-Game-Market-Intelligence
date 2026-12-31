import joblib
import pandas as pd
from pathlib import Path
from fastapi import FastAPI
from pydantic import BaseModel

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="GameScope API",
    description="Video Game Market Intelligence Backend",
    version="1.0.0"
)
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:5173"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://gamescope-video-game-market-intelli.vercel.app",
    ],
    allow_origin_regex=r"https://gamescope-video-game-market-intelligence-fro-git-[a-z0-9-]+-anjum21\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to GameScope API!",
        "status": "Running"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "data" / "cleaned_dataset.csv"

df = pd.read_csv(DATA_PATH)
MODEL_PATH = BASE_DIR / "ml_model" / "gamescope_rf_model.joblib"

model = joblib.load(MODEL_PATH)
class GameInput(BaseModel):
    Platform: str
    Genre: str
    Year_of_Release: float
    Publisher: str
    Critic_Score: float
    User_Score: float


@app.get("/api/overview")
def get_overview():
    return {
        "total_games": int(len(df)),
        "total_platforms": int(df["Platform"].nunique()),
        "total_genres": int(df["Genre"].nunique()),
        "total_publishers": int(df["Publisher"].nunique()),
        "total_global_sales": round(float(df["Global_Sales"].sum()), 2)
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
        "sales": genre_sales.round(2).tolist()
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
        "sales": platform_sales.round(2).tolist()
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
        "sales": publisher_sales.round(2).tolist()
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
        "sales": yearly_sales.round(2).tolist()
    }

@app.get("/api/games")
def get_games():
    games = df[
        ["Name", "Platform", "Genre", "Year_of_Release",
         "Publisher", "Global_Sales"]
    ].head(100)

    return games.fillna("").to_dict(orient="records")


@app.get("/api/regions")
def get_regions():
    regions = {
        "North America": df["NA_Sales"].sum(),
        "Europe": df["EU_Sales"].sum(),
        "Japan": df["JP_Sales"].sum(),
        "Other Regions": df["Other_Sales"].sum()
    }

    return {
        "regions": list(regions.keys()),
        "sales": [round(float(value), 2) for value in regions.values()]
    }

@app.post("/api/predict")
def predict_sales(game: GameInput):
    input_data = pd.DataFrame([game.model_dump()])

    prediction = model.predict(input_data)[0]

    return {
        "predicted_global_sales": round(float(prediction), 2),
        "unit": "million"
    }