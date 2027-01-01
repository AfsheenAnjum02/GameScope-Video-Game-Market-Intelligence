
import "./App.css";
import { useEffect, useMemo, useState } from "react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";

import {
    LayoutDashboard,
    Gamepad2,
    BarChart3,
    TrendingUp,
    Globe,
    Trophy,
    Search,
    Bell,
    Settings,
    Brain,
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV
        ? "http://127.0.0.1:8000"
        : "https://gamescope-backend-ebc91.containers.snapdeploy.app");

function App() {
    const [overview, setOverview] = useState(null);
    const [genres, setGenres] = useState([]);
    const [regions, setRegions] = useState([]);
    const [trends, setTrends] = useState([]);
    const [platforms, setPlatforms] = useState([]);
    const [publishers, setPublishers] = useState([]);
    const [games, setGames] = useState([]);

    // Games Explorer filters
    const [search, setSearch] = useState("");
    const [genreFilter, setGenreFilter] = useState("All");
    const [platformFilter, setPlatformFilter] = useState("All");
    const [yearFilter, setYearFilter] = useState("All");
    const [publisherFilter, setPublisherFilter] = useState("All");
    const [sortOrder, setSortOrder] = useState("high");
    const [gamesError, setGamesError] = useState("");

    // Game Comparison selections
    const [selectedGame1, setSelectedGame1] = useState("0");
    const [selectedGame2, setSelectedGame2] = useState("1");

    // Sales Prediction form
    const [predictionPlatform, setPredictionPlatform] = useState("Wii");
    const [predictionGenre, setPredictionGenre] = useState("Sports");
    const [predictionYear, setPredictionYear] = useState("2006");
    const [predictionPublisher, setPredictionPublisher] = useState("Nintendo");
    const [predictionCriticScore, setPredictionCriticScore] = useState("76");
    const [predictionUserScore, setPredictionUserScore] = useState("8");
    const [predictionResult, setPredictionResult] = useState(null);
    const [predictionError, setPredictionError] = useState("");
    const [predictionLoading, setPredictionLoading] = useState(false);

    // AI Chatbot
    const [chatInput, setChatInput] = useState("");
    const [chatMessages, setChatMessages] = useState([]);
    const [chatLoading, setChatLoading] = useState(false);
    const [chatError, setChatError] = useState("");
    
    useEffect(() => {
        fetch(`${API_BASE_URL}/api/overview`)
            .then((res) => res.json())
            .then(setOverview)
            .catch(console.error);

        fetch(`${API_BASE_URL}/api/genres`)
            .then((res) => res.json())
            .then((data) =>
                setGenres(data.genres.map((genre, i) => ({
                    genre,
                    sales: data.sales[i],
                })))
            )
            .catch(console.error);

        fetch(`${API_BASE_URL}/api/regions`)
            .then((res) => res.json())
            .then((data) =>
                setRegions(data.regions.map((region, i) => ({
                    region,
                    sales: data.sales[i],
                })))
            )
            .catch(console.error);

        fetch(`${API_BASE_URL}/api/trends`)
            .then((res) => res.json())
            .then((data) =>
                setTrends(data.years.map((year, i) => ({
                    year,
                    sales: data.sales[i],
                })))
            )
            .catch(console.error);

        fetch(`${API_BASE_URL}/api/platforms`)
            .then((res) => res.json())
            .then((data) =>
                setPlatforms(data.platforms.map((platform, i) => ({
                    platform,
                    sales: data.sales[i],
                })))
            )
            .catch(console.error);

        fetch(`${API_BASE_URL}/api/publishers`)
            .then((res) => res.json())
            .then((data) =>
                setPublishers(data.publishers.map((publisher, i) => ({
                    publisher,
                    sales: data.sales[i],
                })))
            )
            .catch(console.error);

        // Games API
        fetch(`${API_BASE_URL}/api/games`)
            .then((res) => {
                if (!res.ok) throw new Error("Failed to load games");
                return res.json();
            })
            .then((data) => {
                const records = Array.isArray(data)
                    ? data
                    : data.games || data.data || [];

                if (!Array.isArray(records)) {
                    throw new Error("Unexpected games API response");
                }

                setGames(records);
            })
            .catch((err) => {
                console.error("Games API Error:", err);
                setGamesError(err.message);
            });
    }, []);

    const chartStyle = {
        backgroundColor: "#111a2e",
        border: "1px solid #26334b",
        borderRadius: "8px",
        color: "#ffffff",
    };

    const scrollToSection = (id) => {
        document.getElementById(id)?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    };

    const uniqueValues = (field) =>
        [...new Set(
            games
                .map((game) => game[field])
                .filter((value) => value !== null && value !== undefined && value !== "")
        )].sort((a, b) => String(a).localeCompare(String(b), undefined, {
            numeric: true,
        }));

    const filteredGames = useMemo(() => {
        let result = games.filter((game) => {
            const matchesSearch = String(game.Name || "")
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesGenre =
                genreFilter === "All" || game.Genre === genreFilter;

            const matchesPlatform =
                platformFilter === "All" || game.Platform === platformFilter;

            const matchesYear =
                yearFilter === "All" ||
                String(game.Year_of_Release) === yearFilter;

            const matchesPublisher =
                publisherFilter === "All" ||
                game.Publisher === publisherFilter;

            return (
                matchesSearch &&
                matchesGenre &&
                matchesPlatform &&
                matchesYear &&
                matchesPublisher
            );
        });

        result.sort((a, b) =>
            sortOrder === "high"
                ? Number(b.Global_Sales || 0) - Number(a.Global_Sales || 0)
                : Number(a.Global_Sales || 0) - Number(b.Global_Sales || 0)
        );

        return result;
    }, [
        games,
        search,
        genreFilter,
        platformFilter,
        yearFilter,
        publisherFilter,
        sortOrder,
    ]);

    const selectStyle = {
        background: "#0b1120",
        color: "#e2e8f0",
        border: "1px solid #334155",
        padding: "10px",
        borderRadius: "7px",
        width: "100%",
    };

    const handlePrediction = async (event) => {
        event.preventDefault();
        setPredictionLoading(true);
        setPredictionError("");
        setPredictionResult(null);

       
        

        const payload = {
            Platform: predictionPlatform,
            Genre: predictionGenre,
            Year_of_Release: Number(predictionYear),
            Publisher: predictionPublisher,
            Critic_Score: Number(predictionCriticScore),
            User_Score: Number(predictionUserScore),
        };

        try {
            const response = await fetch(`${API_BASE_URL}/api/predict`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.detail || data.error || "Prediction request failed");
            }
            if (data.predicted_global_sales === undefined) {
                throw new Error("The prediction API returned an unexpected response.");
            }
            setPredictionResult(data);
        } catch (error) {
            setPredictionError(error.message || "Could not get prediction. Check that the backend is running.");
        } finally {
            setPredictionLoading(false);
        }
    };
    const handleChatSubmit = async (event) => {
        event.preventDefault();

        const question = chatInput.trim();
        if (!question || chatLoading) return;

        setChatMessages((previous) => [
            ...previous,
            { role: "user", content: question }
        ]);

        setChatInput("");
        setChatLoading(true);
        setChatError("");

        try {
            const response = await fetch(`${API_BASE_URL}/api/chat`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ question })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Chat request failed");
            }

            setChatMessages((previous) => [
                ...previous,
                {
                    role: "assistant",
                    content: data.answer || "No answer returned.",
                    sources: data.sources || []
                }
            ]);
        } catch (error) {
            setChatError(error.message || "Unable to connect to AI assistant.");
        } finally {
            setChatLoading(false);
        }
    };

    return (
        <div className="app">
            {/* Sidebar */}
            <aside className="sidebar">
                <h2><Gamepad2 /> GameScope</h2>
                <p className="menu-label">MENU</p>

                <nav>
                    <a onClick={() => scrollToSection("overview")}><LayoutDashboard /> Overview</a>
                    <a onClick={() => scrollToSection("analytics")}><BarChart3 /> Analytics</a>
                    <a onClick={() => scrollToSection("trends")}><TrendingUp /> Sales Trends</a>
                    <a onClick={() => scrollToSection("regional")}><Globe /> Regional Insights</a>
                    <a onClick={() => scrollToSection("games-explorer")}><Trophy /> Top Games</a>
                    <a onClick={() => scrollToSection("game-comparison")}><BarChart3 /> Game Comparison</a>
                    <a onClick={() => scrollToSection("prediction")}><Brain /> Sales Prediction</a>
                    <a onClick={() => scrollToSection("ai-chatbot")}>
                        <Brain /> AI Assistant
                    </a>
                    <a onClick={() => scrollToSection("business-insights")}><TrendingUp /> Business Insights</a>
                </nav>

                <div className="sidebar-bottom">
                    <a onClick={() => scrollToSection("settings")}><Settings /> Settings</a>
                </div>
            </aside>

            <main className="main">
                <header className="topbar">
                    <div>
                        <h1>Dashboard Overview</h1>
                        <p>Video Game Market Intelligence</p>
                    </div>
                    <div className="header-actions">
                        <Search />
                        <Bell />
                    </div>
                </header>

                <section className="welcome">
                    <h2>Welcome to GameScope</h2>
                    <p>
                        Explore video game sales, market trends,
                        regional performance and predictions.
                    </p>
                </section>

                {/* KPI Cards */}
                <section className="stats-grid" id="overview">
                    <div className="stat-card">
                        <span>Total Games</span>
                        <h2>{overview?.total_games ?? "Loading..."}</h2>
                        <small>Games in dataset</small>
                    </div>
                    <div className="stat-card">
                        <span>Global Sales</span>
                        <h2>{overview ? overview.total_global_sales.toLocaleString() + "M" : "Loading..."}</h2>
                        <small>Total worldwide sales</small>
                    </div>
                    <div className="stat-card">
                        <span>Platforms</span>
                        <h2>{overview?.total_platforms ?? "Loading..."}</h2>
                        <small>Gaming platforms</small>
                    </div>
                    <div className="stat-card">
                        <span>Publishers</span>
                        <h2>{overview?.total_publishers ?? "Loading..."}</h2>
                        <small>Unique publishers</small>
                    </div>
                </section>

                {/* Genre and Regional Charts */}
                <section className="content-grid" id="analytics">
                    <div className="panel">
                        <h3>Genre Sales Analytics</h3>
                        <p>Global sales by game genre (Millions)</p>
                        <div style={{ width: "100%", height: 280, marginTop: 20 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={genres}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#26334b" />
                                    <XAxis dataKey="genre" stroke="#94a3b8" tick={{ fontSize: 10 }} interval={0} angle={-30} textAnchor="end" height={65} />
                                    <YAxis stroke="#94a3b8" />
                                    <Tooltip contentStyle={chartStyle} />
                                    <Bar dataKey="sales" fill="#60a5fa" radius={[5, 5, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="panel" id="regional">
                        <h3>Regional Insights</h3>
                        <p>Sales distribution by region (Millions)</p>
                        <div style={{ width: "100%", height: 280, marginTop: 20 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={regions}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#26334b" />
                                    <XAxis dataKey="region" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                                    <YAxis stroke="#94a3b8" />
                                    <Tooltip contentStyle={chartStyle} />
                                    <Bar dataKey="sales" fill="#34d399" radius={[5, 5, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </section>

                {/* Yearly Trends */}
                <section className="panel" id="trends">
                    <h3>Yearly Sales Trends</h3>
                    <p>Global sales by release year (Millions)</p>
                    <div style={{ width: "100%", height: 320, marginTop: 20 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trends}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#26334b" />
                                <XAxis dataKey="year" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip contentStyle={chartStyle} />
                                <Line type="monotone" dataKey="sales" stroke="#a78bfa" strokeWidth={3} dot={{ r: 3 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </section>

                {/* Platform and Publisher Charts */}
                <section className="content-grid">
                    <div className="panel">
                        <h3>Platform Sales</h3>
                        <p>Global sales by gaming platform (Millions)</p>
                        <div style={{ width: "100%", height: 650, marginTop: 20 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={platforms} layout="vertical" margin={{ left: 10, right: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#26334b" />
                                    <XAxis type="number" stroke="#94a3b8" />
                                    <YAxis type="category" dataKey="platform" stroke="#94a3b8" width={55} tick={{ fontSize: 11 }} />
                                    <Tooltip contentStyle={chartStyle} />
                                    <Bar dataKey="sales" fill="#fbbf24" radius={[0, 5, 5, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="panel">
                        <h3>Top 10 Publishers</h3>
                        <p>Publishers ranked by global sales (Millions)</p>
                        <div style={{ width: "100%", height: 320, marginTop: 20 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={publishers.slice(0, 10)} layout="vertical" margin={{ left: 25, right: 15 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#26334b" />
                                    <XAxis type="number" stroke="#94a3b8" />
                                    <YAxis type="category" dataKey="publisher" stroke="#94a3b8" width={125} tick={{ fontSize: 10 }} />
                                    <Tooltip contentStyle={chartStyle} />
                                    <Bar dataKey="sales" fill="#f472b6" radius={[0, 5, 5, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </section>

                {/* Games Explorer */}
                <section className="panel" id="games-explorer">
                    <h3>Games Explorer</h3>
                    <p>Search, filter and explore video game sales data.</p>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                        gap: 12,
                        marginTop: 20,
                        marginBottom: 20
                    }}>
                        <input
                            style={selectStyle}
                            placeholder="Search game name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <select style={selectStyle} value={genreFilter} onChange={(e) => setGenreFilter(e.target.value)}>
                            <option value="All">All Genres</option>
                            {uniqueValues("Genre").map((value) => <option key={value} value={value}>{value}</option>)}
                        </select>

                        <select style={selectStyle} value={platformFilter} onChange={(e) => setPlatformFilter(e.target.value)}>
                            <option value="All">All Platforms</option>
                            {uniqueValues("Platform").map((value) => <option key={value} value={value}>{value}</option>)}
                        </select>

                        <select style={selectStyle} value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
                            <option value="All">All Years</option>
                            {uniqueValues("Year_of_Release").map((value) => <option key={value} value={String(value)}>{value}</option>)}
                        </select>

                        <select style={selectStyle} value={publisherFilter} onChange={(e) => setPublisherFilter(e.target.value)}>
                            <option value="All">All Publishers</option>
                            {uniqueValues("Publisher").map((value) => <option key={value} value={value}>{value}</option>)}
                        </select>

                        <select style={selectStyle} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                            <option value="high">Highest Sales First</option>
                            <option value="low">Lowest Sales First</option>
                        </select>
                    </div>

                    <p style={{ marginBottom: 12 }}>
                        Showing <strong>{filteredGames.length}</strong> games
                    </p>

                    {gamesError ? (
                        <p style={{ color: "#f87171" }}>Could not load games: {gamesError}</p>
                    ) : games.length === 0 ? (
                        <p>Loading games...</p>
                    ) : filteredGames.length === 0 ? (
                        <p>No games match your filters.</p>
                    ) : (
                        <div style={{ overflowX: "auto" }}>
                            <table style={{
                                width: "100%",
                                borderCollapse: "collapse",
                                minWidth: "750px",
                                textAlign: "left"
                            }}>
                                <thead>
                                    <tr style={{ background: "#1e293b" }}>
                                        {["Game Name", "Platform", "Genre", "Year", "Publisher", "Global Sales (M)"].map((heading) => (
                                            <th key={heading} style={{ padding: 12, borderBottom: "1px solid #334155" }}>
                                                {heading}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredGames.map((game, index) => (
                                        <tr key={`${game.Name}-${game.Platform}-${index}`}>
                                            <td style={{ padding: 12, borderBottom: "1px solid #26334b" }}>{game.Name || "Unknown"}</td>
                                            <td style={{ padding: 12, borderBottom: "1px solid #26334b" }}>{game.Platform || "N/A"}</td>
                                            <td style={{ padding: 12, borderBottom: "1px solid #26334b" }}>{game.Genre || "N/A"}</td>
                                            <td style={{ padding: 12, borderBottom: "1px solid #26334b" }}>{game.Year_of_Release ?? "N/A"}</td>
                                            <td style={{ padding: 12, borderBottom: "1px solid #26334b" }}>{game.Publisher || "N/A"}</td>
                                            <td style={{ padding: 12, borderBottom: "1px solid #26334b" }}>{Number(game.Global_Sales || 0).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                {/* Game Comparison */}
                <section className="panel" id="game-comparison">
                    <h3>Game Comparison</h3>
                    <p>Compare two video games based on their market performance.</p>

                    {gamesError ? (
                        <p style={{ color: "#f87171" }}>Could not load games: {gamesError}</p>
                    ) : games.length < 2 ? (
                        <p>Loading games for comparison...</p>
                    ) : (
                        <>
                            <div style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                                gap: 15,
                                marginTop: 20
                            }}>
                                <div>
                                    <label htmlFor="compare-game-one">First Game</label>
                                    <select
                                        id="compare-game-one"
                                        style={selectStyle}
                                        value={selectedGame1}
                                        onChange={(e) => setSelectedGame1(e.target.value)}
                                    >
                                        {games.map((game, index) => (
                                            <option key={`first-${index}`} value={String(index)}>
                                                {game.Name || "Unknown Game"} ({game.Platform || "N/A"})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="compare-game-two">Second Game</label>
                                    <select
                                        id="compare-game-two"
                                        style={selectStyle}
                                        value={selectedGame2}
                                        onChange={(e) => setSelectedGame2(e.target.value)}
                                    >
                                        {games.map((game, index) => (
                                            <option key={`second-${index}`} value={String(index)}>
                                                {game.Name || "Unknown Game"} ({game.Platform || "N/A"})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {(() => {
                                const game1 = games[Number(selectedGame1)];
                                const game2 = games[Number(selectedGame2)];

                                if (!game1 || !game2) return null;

                                const details = [
                                    { label: "Platform", key: "Platform" },
                                    { label: "Genre", key: "Genre" },
                                    { label: "Release Year", key: "Year_of_Release" },
                                    { label: "Publisher", key: "Publisher" },
                                    { label: "Global Sales (Millions)", key: "Global_Sales" },
                                ];

                                const sales1 = Number(game1.Global_Sales || 0);
                                const sales2 = Number(game2.Global_Sales || 0);

                                return (
                                    <div style={{ overflowX: "auto", marginTop: 25 }}>
                                        <table style={{
                                            width: "100%",
                                            minWidth: "550px",
                                            borderCollapse: "collapse",
                                            textAlign: "center"
                                        }}>
                                            <thead>
                                                <tr style={{ background: "#1e293b" }}>
                                                    <th style={{ padding: 14 }}>Details</th>
                                                    <th style={{ padding: 14, color: "#60a5fa" }}>{game1.Name || "Game 1"}</th>
                                                    <th style={{ padding: 14, color: "#34d399" }}>{game2.Name || "Game 2"}</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {details.map((item) => (
                                                    <tr key={item.key}>
                                                        <td style={{ padding: 13, borderBottom: "1px solid #26334b", fontWeight: "bold" }}>
                                                            {item.label}
                                                        </td>
                                                        <td style={{ padding: 13, borderBottom: "1px solid #26334b" }}>
                                                            {item.key === "Global_Sales" ? sales1.toFixed(2) : (game1[item.key] ?? "N/A")}
                                                        </td>
                                                        <td style={{ padding: 13, borderBottom: "1px solid #26334b" }}>
                                                            {item.key === "Global_Sales" ? sales2.toFixed(2) : (game2[item.key] ?? "N/A")}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>

                                        <div style={{ marginTop: 20, padding: 16, background: "#1e293b", borderRadius: 10 }}>
                                            <h3>Comparison Result</h3>
                                            {sales1 > sales2 ? (
                                                <p style={{ color: "#60a5fa", marginTop: 10 }}>
                                                    {game1.Name} has higher global sales by {(sales1 - sales2).toFixed(2)} million.
                                                </p>
                                            ) : sales2 > sales1 ? (
                                                <p style={{ color: "#34d399", marginTop: 10 }}>
                                                    {game2.Name} has higher global sales by {(sales2 - sales1).toFixed(2)} million.
                                                </p>
                                            ) : (
                                                <p style={{ marginTop: 10 }}>Both games have equal global sales.</p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })()}
                        </>
                    )}
                    <p style={{ marginTop: 14, color: "#94a3b8", fontSize: 12 }}>
                        Comparison currently uses the games returned by the existing Games API (up to 100 records).
                    </p>
                </section>

                {/* Sales Prediction */}
                <section className="panel" id="prediction">
                    <h3>Sales Prediction</h3>
                    <p>Estimate a game's global sales using the trained Random Forest model.</p>

                    <form onSubmit={handlePrediction}>
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                            gap: 15,
                            marginTop: 20,
                        }}>
                            <div>
                                <label htmlFor="prediction-platform">Platform</label>
                                <select id="prediction-platform" style={selectStyle} value={predictionPlatform} onChange={(e) => setPredictionPlatform(e.target.value)} required>
                                    {uniqueValues("Platform").map((value) => <option key={value} value={value}>{value}</option>)}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="prediction-genre">Genre</label>
                                <select id="prediction-genre" style={selectStyle} value={predictionGenre} onChange={(e) => setPredictionGenre(e.target.value)} required>
                                    {uniqueValues("Genre").map((value) => <option key={value} value={value}>{value}</option>)}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="prediction-year">Release Year</label>
                                <input id="prediction-year" type="number" min="1980" max="2035" style={selectStyle} value={predictionYear} onChange={(e) => setPredictionYear(e.target.value)} required />
                            </div>

                            <div>
                                <label htmlFor="prediction-publisher">Publisher</label>
                                <select id="prediction-publisher" style={selectStyle} value={predictionPublisher} onChange={(e) => setPredictionPublisher(e.target.value)} required>
                                    {uniqueValues("Publisher").map((value) => <option key={value} value={value}>{value}</option>)}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="prediction-critic">Critic Score (0–100)</label>
                                <input id="prediction-critic" type="number" min="0" max="100" step="1" style={selectStyle} value={predictionCriticScore} onChange={(e) => setPredictionCriticScore(e.target.value)} required />
                            </div>

                            <div>
                                <label htmlFor="prediction-user">User Score (0–10)</label>
                                <input id="prediction-user" type="number" min="0" max="10" step="0.1" style={selectStyle} value={predictionUserScore} onChange={(e) => setPredictionUserScore(e.target.value)} required />
                            </div>
                        </div>

                        <button type="submit" disabled={predictionLoading} style={{
                            marginTop: 20,
                            padding: "12px 22px",
                            border: "none",
                            borderRadius: 8,
                            background: predictionLoading ? "#475569" : "#2563eb",
                            color: "white",
                            fontWeight: 600,
                            cursor: predictionLoading ? "wait" : "pointer",
                        }}>
                            {predictionLoading ? "Predicting..." : "Predict Global Sales"}
                        </button>
                    </form>

                    {predictionError && (
                        <p role="alert" style={{ color: "#f87171", marginTop: 18 }}>{predictionError}</p>
                    )}

                    {predictionResult && (
                        <div style={{ marginTop: 22, padding: 20, background: "#1e293b", border: "1px solid #334155", borderRadius: 10 }}>
                            <p style={{ color: "#94a3b8" }}>Predicted Global Sales</p>
                            <h2 style={{ color: "#34d399", fontSize: 30, marginTop: 8 }}>
                                {Number(predictionResult.predicted_global_sales).toFixed(2)} {predictionResult.unit || "million"}
                            </h2>
                            <p style={{ color: "#94a3b8", fontSize: 12, marginTop: 10 }}>
                                This is a model estimate based on the selected game details and ratings, not a guaranteed sales result.
                            </p>
                        </div>
                    )}

                    <p style={{ color: "#94a3b8", fontSize: 12, marginTop: 18 }}>
                        Note: This model uses Critic Score and User Score as inputs. These ratings may not be available before a game is released, so this is not strictly a pre-release prediction.
                    </p>
                </section>

                {/* Business Insights */}
                <section className="panel" id="business-insights">
                    <h3>Business Insights</h3>
                    <p>Quick market observations based on the historical sales data in this dashboard.</p>

                    {(() => {
                        const topGenre = [...genres].sort((a, b) => b.sales - a.sales)[0];
                        const topPlatform = [...platforms].sort((a, b) => b.sales - a.sales)[0];
                        const topRegion = [...regions].sort((a, b) => b.sales - a.sales)[0];
                        const topPublisher = [...publishers].sort((a, b) => b.sales - a.sales)[0];
                        const peakYear = [...trends].sort((a, b) => b.sales - a.sales)[0];
                        const insights = [
                            { title: "Leading Genre", value: topGenre?.genre, detail: topGenre ? `${Number(topGenre.sales).toFixed(2)} million global sales` : "Loading data..." },
                            { title: "Leading Platform", value: topPlatform?.platform, detail: topPlatform ? `${Number(topPlatform.sales).toFixed(2)} million global sales` : "Loading data..." },
                            { title: "Strongest Region", value: topRegion?.region, detail: topRegion ? `${Number(topRegion.sales).toFixed(2)} million global sales` : "Loading data..." },
                            { title: "Top Publisher", value: topPublisher?.publisher, detail: topPublisher ? `${Number(topPublisher.sales).toFixed(2)} million global sales` : "Loading data..." },
                            { title: "Peak Sales Year", value: peakYear?.year, detail: peakYear ? `${Number(peakYear.sales).toFixed(2)} million global sales` : "Loading data..." },
                        ];

                        return (
                            <>
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginTop: 20 }}>
                                    {insights.map((item) => (
                                        <div key={item.title} style={{ background: "#111a2e", border: "1px solid #26334b", borderRadius: 10, padding: 16 }}>
                                            <p style={{ color: "#94a3b8", fontSize: 13 }}>{item.title}</p>
                                            <h3 style={{ color: "#e2e8f0", margin: "10px 0", overflowWrap: "anywhere" }}>{item.value ?? "Loading..."}</h3>
                                            <p style={{ color: "#34d399", fontSize: 12 }}>{item.detail}</p>
                                        </div>
                                    ))}
                                </div>
                                <div style={{ marginTop: 20, padding: 16, background: "#1e293b", borderRadius: 10 }}>
                                    <h3>Market Takeaways</h3>
                                    <ul style={{ paddingLeft: 20, lineHeight: 1.9, color: "#cbd5e1", marginTop: 10 }}>
                                        <li>{topGenre ? `${topGenre.genre} is the highest-selling genre in the dataset.` : "Genre data is loading."}</li>
                                        <li>{topPlatform ? `${topPlatform.platform} leads the listed platforms in total global sales.` : "Platform data is loading."}</li>
                                        <li>{topRegion ? `${topRegion.region} contributes the largest regional sales total.` : "Regional data is loading."}</li>
                                        <li>{peakYear ? `${peakYear.year} is the peak year by recorded global sales.` : "Yearly trend data is loading."}</li>
                                    </ul>
                                </div>
                            </>
                        );
                    })()}
                    <p style={{ color: "#94a3b8", fontSize: 12, marginTop: 16 }}>
                        These insights describe historical dataset patterns. They do not guarantee future market performance.
                    </p>
                </section>

                {/* AI Chatbot */}
                <section className="panel" id="ai-chatbot">
                    <h3>
                        <Brain size={22} style={{ verticalAlign: "middle" }} />
                        {" "}GameScope AI Assistant
                    </h3>

                    <p>
                        Ask questions about video game sales, publishers,
                        platforms, genres and market trends.
                    </p>

                    <div style={{
                        marginTop: 20,
                        padding: 16,
                        minHeight: 250,
                        maxHeight: 450,
                        overflowY: "auto",
                        background: "#0b1120",
                        border: "1px solid #26334b",
                        borderRadius: 10
                    }}>
                        {chatMessages.length === 0 ? (
                            <div style={{ textAlign: "center", padding: 35 }}>
                                <Brain size={38} color="#60a5fa" />
                                <h3 style={{ marginTop: 12 }}>Welcome to GameScope AI!</h3>
                                <p style={{ color: "#94a3b8", marginTop: 8 }}>
                                    Ask me anything about your video game dataset.
                                </p>
                            </div>
                        ) : (
                            chatMessages.map((message, index) => (
                                <div key={index} style={{
                                    marginBottom: 15,
                                    padding: 14,
                                    borderRadius: 9,
                                    background: message.role === "user"
                                        ? "#1e3a5f"
                                        : "#1e293b",
                                    marginLeft: message.role === "user" ? "auto" : 0,
                                    maxWidth: "90%"
                                }}>
                                    <strong style={{
                                        color: message.role === "user"
                                            ? "#93c5fd"
                                            : "#34d399"
                                    }}>
                                        {message.role === "user" ? "You" : "GameScope AI"}
                                    </strong>

                                    <p style={{
                                        marginTop: 8,
                                        whiteSpace: "pre-wrap",
                                        lineHeight: 1.6
                                    }}>
                                        {message.content}
                                    </p>

                                    {message.sources?.length > 0 && (
                                        <div style={{ marginTop: 10, fontSize: 12 }}>
                                            <strong>Sources:</strong>
                                            {message.sources.map((source, i) => (
                                                <p key={i} style={{ color: "#94a3b8" }}>
                                                    {typeof source === "string"
                                                        ? source
                                                        : JSON.stringify(source)}
                                                </p>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))
                        )}

                        {chatLoading && (
                            <p style={{ color: "#60a5fa" }}>
                                GameScope AI is thinking...
                            </p>
                        )}
                    </div>

                    {chatError && (
                        <p style={{ color: "#f87171", marginTop: 12 }}>
                            {chatError}
                        </p>
                    )}

                    <form onSubmit={handleChatSubmit} style={{
                        display: "flex",
                        gap: 10,
                        marginTop: 15
                    }}>
                        <input
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            placeholder="Ask GameScope AI a question..."
                            style={{
                                ...selectStyle,
                                flex: 1,
                                minWidth: 0
                            }}
                            disabled={chatLoading}
                        />

                        <button
                            type="submit"
                            disabled={chatLoading || !chatInput.trim()}
                            style={{
                                padding: "10px 20px",
                                border: 0,
                                borderRadius: 8,
                                background: "#2563eb",
                                color: "white",
                                fontWeight: 600,
                                cursor: "pointer"
                            }}
                        >
                            {chatLoading ? "Sending..." : "Send"}
                        </button>
                    </form>
                </section>

                {/* Dashboard Settings */}
                <section className="panel" id="settings">
                    <h3>Dashboard Settings</h3>
                    <p>Manage dashboard data and restore the default form and filter settings.</p>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: 15,
                        marginTop: 20,
                    }}>
                        <div style={{ background: "#111a2e", border: "1px solid #26334b", borderRadius: 10, padding: 18 }}>
                            <h4>Refresh Dashboard</h4>
                            <p style={{ color: "#94a3b8", fontSize: 13, margin: "10px 0 16px" }}>
                                Reload the dashboard and fetch the latest available data from the local backend.
                            </p>
                            <button type="button" onClick={() => window.location.reload()} style={{
                                padding: "10px 16px", border: 0, borderRadius: 7,
                                background: "#2563eb", color: "white", fontWeight: 600, cursor: "pointer"
                            }}>
                                Refresh Dashboard
                            </button>
                        </div>

                        <div style={{ background: "#111a2e", border: "1px solid #26334b", borderRadius: 10, padding: 18 }}>
                            <h4>Reset Games Explorer</h4>
                            <p style={{ color: "#94a3b8", fontSize: 13, margin: "10px 0 16px" }}>
                                Clear the search and return all game filters and sorting to their defaults.
                            </p>
                            <button type="button" onClick={() => {
                                setSearch("");
                                setGenreFilter("All");
                                setPlatformFilter("All");
                                setYearFilter("All");
                                setPublisherFilter("All");
                                setSortOrder("high");
                            }} style={{
                                padding: "10px 16px", border: 0, borderRadius: 7,
                                background: "#0f766e", color: "white", fontWeight: 600, cursor: "pointer"
                            }}>
                                Reset Filters
                            </button>
                        </div>

                        <div style={{ background: "#111a2e", border: "1px solid #26334b", borderRadius: 10, padding: 18 }}>
                            <h4>Reset Prediction Form</h4>
                            <p style={{ color: "#94a3b8", fontSize: 13, margin: "10px 0 16px" }}>
                                Restore the sample inputs and clear the previous prediction result or error.
                            </p>
                            <button type="button" onClick={() => {
                                setPredictionPlatform("Wii");
                                setPredictionGenre("Sports");
                                setPredictionYear("2006");
                                setPredictionPublisher("Nintendo");
                                setPredictionCriticScore("76");
                                setPredictionUserScore("8");
                                setPredictionResult(null);
                                setPredictionError("");
                            }} style={{
                                padding: "10px 16px", border: 0, borderRadius: 7,
                                background: "#7c3aed", color: "white", fontWeight: 600, cursor: "pointer"
                            }}>
                                Reset Prediction
                            </button>
                        </div>
                    </div>

                    <div style={{ marginTop: 20, padding: 15, borderRadius: 9, background: "#1e293b" }}>
                        <p style={{ color: "#cbd5e1", fontSize: 13 }}>
                            <strong>Data source:</strong> Local GameScope FastAPI backend. Keep the backend running to load dashboard data and use sales prediction.
                        </p>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default App;
