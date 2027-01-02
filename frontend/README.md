# 🎮 GameScope – Video Game Market Intelligence

An interactive data analytics and AI-powered platform for exploring historical video game sales, discovering market trends, comparing game performance, and estimating global sales.

[🌐 Live Website](https://gamescope-video-game-market-intelligence-frontend-4kj32kdyd.vercel.app/) · [💻 GitHub Repository](https://github.com/AfsheenAnjum02/GameScope-Video-Game-Market-Intelligence) · [⚙️ Backend API](https://gamescope-new-backend-ebc91.containers.snapdeploy.app)

---

## 📌 Project Overview

The video game industry generates large amounts of sales data across different platforms, genres, publishers, and regions. Understanding this data can help identify market trends and patterns in game performance.

GameScope addresses this challenge by providing an interactive platform where users can explore historical video game sales, compare market performance, understand regional preferences, and obtain machine-learning-based sales estimates.

The application combines data analytics, machine learning, an interactive React dashboard, and a domain-specific AI assistant in one full-stack solution.

## ✨ Key Features

### 1. Interactive Analytics Dashboard
- Overview of total games, global sales, platforms, genres, and publishers.
- Sales comparisons across different genres and platforms.
- Top publishers and regional sales insights.
- Historical sales trends.
- Interactive charts and visualizations.

### 2. Games Explorer
- Explore available game records.
- View game details and sales information.
- Search and navigate game data.

### 3. Machine Learning – Sales Prediction
- Random Forest Regressor for estimating global game sales.
- Uses platform, genre, release year, publisher, critic score, and user score.
- Accepts game attributes and returns an estimated global sales value.

### 4. AI-Powered RAG Chatbot
- Answers questions related to the video game market and project knowledge.
- Uses document retrieval to provide context-based responses.
- Integrates LangChain, Hugging Face embeddings, FAISS, and Groq API.
- Provides relevant information from indexed knowledge documents.

### 5. Full-Stack Deployment
- React frontend deployed on Vercel.
- FastAPI backend deployed on SnapDeploy.
- REST API integration between frontend and backend.
- Docker-based backend packaging.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Programming | Python, JavaScript |
| Data Analysis | Pandas, NumPy |
| Data Visualization | Matplotlib, Seaborn, Recharts |
| Machine Learning | Scikit-learn, Random Forest Regressor |
| AI & RAG | LangChain, Hugging Face Embeddings, FAISS, Groq API |
| Frontend | React.js, CSS |
| Backend | FastAPI, REST APIs |
| Deployment | Vercel, SnapDeploy, Docker |
| Version Control | Git, GitHub |

## 📊 Dataset

**Dataset:** Video Game Sales with Ratings  
**Source:** Kaggle

The project uses historical video game sales data containing information such as:

- Game title
- Platform
- Release year
- Genre
- Publisher
- North American sales
- European sales
- Japanese sales
- Other regional sales
- Global sales
- Critic and user ratings

The original dataset was inspected, cleaned, and preprocessed before being used for analysis and model development.

The cleaned dataset contains **16,448 records**.

Sales values are represented in millions of units.

## 🧹 Data Cleaning and Exploratory Data Analysis

The data preparation and EDA process included:

- Inspecting missing values and duplicate records.
- Handling missing and invalid values.
- Cleaning and converting data types.
- Analyzing sales distributions and outliers.
- Comparing sales across genres, platforms, publishers, and years.
- Exploring regional sales preferences.
- Studying relationships between ratings and global sales.

## 🤖 Machine Learning Model

A Random Forest Regressor was trained to estimate global video game sales.

**Input Features:**
- Platform
- Genre
- Year of Release
- Publisher
- Critic Score
- User Score

**Target Variable:** Global Sales

**Evaluation Metrics:**

| Metric | Saved Model Result |
|---|---:|
| MAE | 0.4525 |
| RMSE | 1.9032 |
| R² Score | 0.1408 |

The model provides estimates based on historical data. Its predictions are not guaranteed, and the use of critic and user ratings means it should not be considered a strictly pre-release prediction system.

## 🧠 AI Assistant Architecture

The GameScope chatbot follows a Retrieval-Augmented Generation (RAG) approach.

1. Relevant gaming-market knowledge documents are loaded.
2. Documents are