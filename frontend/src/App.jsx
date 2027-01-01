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
    Brain,
    MessageCircle,
    Building2,
    Settings,
    RefreshCw,
    Search,
    Send,
    Menu,
    X,
    Sparkles,
    Database,
    CircleHelp,
} from "lucide-react";

const API_BASE_URL =
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV
        ? "http://127.0.0.1:8000"
        : "https://gamescope-backend-ebc91.containers.snapdeploy.app");

const NAV_ITEMS = [
    { id: "ask", label: "Ask Me", icon: MessageCircle, group: "MAIN" },
    { id: "overview", label: "Overview", icon: LayoutDashboard, group: "ANALYTICS" },
    { id: "trends", label: "Sales Trends", icon: TrendingUp, group: "ANALYTICS" },
    { id: "regions", label: "Regional Insights", icon: Globe, group: "ANALYTICS" },
    { id: "games", label: "Top Games", icon: Trophy, group: "ANALYTICS" },
    { id: "publishers", label: "Publishers", icon: Building2, group: "ANALYTICS" },
    { id: "platforms", label: "Platforms & Genres", icon: Gamepad2, group: "ANALYTICS" },
    { id: "comparison", label: "Game Comparison", icon: BarChart3, group: "TOOLS" },
    { id: "prediction", label: "Sales Prediction", icon: Brain, group: "TOOLS" },
    { id: "insights", label: "Business Insights", icon: TrendingUp, group: "TOOLS" },
    { id: "settings", label: "Settings", icon: Settings, group: "OTHER" },
];

const FAQS = [
    "Which game has the highest global sales?",
    "Which publisher has the highest global sales?",
    "Which region has the most video game sales?",
    "What are the yearly video game sales trends?",
    "Which gaming platform performs best?",
];

const chartTooltipStyle = {
    backgroundColor: "#101a2d",
    border: "1px solid #293852",
    borderRadius: "10px",
    color: "#f8fafc",
};

function formatSales(value) {
    const number = Number(value);
    return Number.isFinite(number)
        ? `${number.toLocaleString(undefined, { maximumFractionDigits: 2 })}M`
        : "—";
}

function PageHeading({ eyebrow, title, description, action }) {
    return (
        <div className="page-heading">
            <div>
                {eyebrow && <div className="eyebrow">{eyebrow}</div>}
                <h1>{title}</h1>
                {description && <p>{description}</p>}
            </div>
            {action}
        </div>
    );
}

function StatCard({ label, value, note, icon: Icon }) {
    return (
        <article className="stat-card">
            <div className="stat-card-top">
                <span>{label}</span>
                {Icon && <span className="stat-icon"><Icon size={19} /></span>}
            </div>
            <strong>{value ?? "Loading..."}</strong>
            <small>{note}</small>
        </article>
    );
}

function ChartPanel({ title, subtitle, children, className = "" }) {
    return (
        <section className={`panel chart-panel ${className}`}>
            <div className="panel-heading">
                <div>
                    <h2>{title}</h2>
                    {subtitle && <p>{subtitle}</p>}
                </div>
            </div>
            {children}
        </section>
    );
}

function EmptyChart({ message = "Chart data is loading..." }) {
    return <div className="empty-state">{message}</div>;
}

function App() {
    const [activePage, setActivePage] = useState("ask");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [overview, setOverview] = useState(null);
    const [genres, setGenres] = useState([]);
    const [regions, setRegions] = useState([]);
    const [trends, setTrends] = useState([]);
    const [platforms, setPlatforms] = useState([]);
    const [publishers, setPublishers] = useState([]);
    const [games, setGames] = useState([]);
    const [dataLoading, setDataLoading] = useState(true);
    const [dataError, setDataError] = useState("");

    const [search, setSearch] = useState("");
    const [genreFilter, setGenreFilter] = useState("All");
    const [platformFilter, setPlatformFilter] = useState("All");
    const [yearFilter, setYearFilter] = useState("All");
    const [publisherFilter, setPublisherFilter] = useState("All");
    const [sortOrder, setSortOrder] = useState("high");

    const [selectedGame1, setSelectedGame1] = useState("");
    const [selectedGame2, setSelectedGame2] = useState("");

    const [predictionPlatform, setPredictionPlatform] = useState("");
    const [predictionGenre, setPredictionGenre] = useState("");
    const [predictionYear, setPredictionYear] = useState("");
    const [predictionPublisher, setPredictionPublisher] = useState("");
    const [predictionCriticScore, setPredictionCriticScore] = useState("");
    const [predictionUserScore, setPredictionUserScore] = useState("");
    const [predictionResult, setPredictionResult] = useState(null);
    const [predictionError, setPredictionError] = useState("");
    const [predictionLoading, setPredictionLoading] = useState(false);

    const [chatInput, setChatInput] = useState("");
    const [chatMessages, setChatMessages] = useState([]);
    const [chatLoading, setChatLoading] = useState(false);
    const [chatError, setChatError] = useState("");

    const loadDashboardData = async () => {
        setDataLoading(true);
        setDataError("");
        const getJson = async (path) => {
            const response = await fetch(`${API_BASE_URL}${path}`);
            if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
            return response.json();
        };

        const results = await Promise.allSettled([
            getJson("/api/overview"),
            getJson("/api/genres"),
            getJson("/api/regions"),
            getJson("/api/trends"),
            getJson("/api/platforms"),
            getJson("/api/publishers"),
            getJson("/api/games"),
        ]);

        const errors = [];
        const [overviewResult, genresResult, regionsResult, trendsResult, platformsResult, publishersResult, gamesResult] = results;

        if (overviewResult.status === "fulfilled") setOverview(overviewResult.value);
        else errors.push("overview");

        const mapPairs = (result, keyName, labelName) => {
            if (result.status !== "fulfilled") {
                errors.push(keyName);
                return [];
            }
            const data = result.value || {};
            const labels = Array.isArray(data[keyName]) ? data[keyName] : [];
            const values = Array.isArray(data.sales) ? data.sales : [];
            return labels.map((label, index) => ({
                [labelName]: label,
                sales: Number(values[index] ?? 0),
            }));
        };

        setGenres(mapPairs(genresResult, "genres", "genre"));
        setRegions(mapPairs(regionsResult, "regions", "region"));
        setTrends(mapPairs(trendsResult, "years", "year"));
        setPlatforms(mapPairs(platformsResult, "platforms", "platform"));
        setPublishers(mapPairs(publishersResult, "publishers", "publisher"));

        if (gamesResult.status === "fulfilled") {
            const payload = gamesResult.value;
            const records = Array.isArray(payload)
                ? payload
                : payload?.games || payload?.data || [];
            if (Array.isArray(records)) setGames(records);
            else errors.push("games");
        } else {
            errors.push("games");
        }

        if (errors.length) {
            setDataError(`Some data could not be loaded: ${errors.join(", ")}. Check that the backend is running.`);
        }
        setDataLoading(false);
    };

    useEffect(() => {
        loadDashboardData();
    }, []);

    const uniqueValues = (field) =>
        [...new Set(
            games
                .map((game) => game[field])
                .filter((value) => value !== null && value !== undefined && value !== "")
        )].sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }));

    useEffect(() => {
        if (!games.length) return;
        const first = games[0];
        setPredictionPlatform((current) => current || first.Platform || uniqueValues("Platform")[0] || "");
        setPredictionGenre((current) => current || first.Genre || uniqueValues("Genre")[0] || "");
        setPredictionYear((current) => current || String(first.Year_of_Release || ""));
        setPredictionPublisher((current) => current || first.Publisher || uniqueValues("Publisher")[0] || "");
        setSelectedGame1((current) => current || "0");
        setSelectedGame2((current) => current || (games.length > 1 ? "1" : "0"));
    }, [games]);

    const filteredGames = useMemo(() => {
        const result = games.filter((game) => {
            const matchesSearch = String(game.Name || "").toLowerCase().includes(search.toLowerCase());
            const matchesGenre = genreFilter === "All" || game.Genre === genreFilter;
            const matchesPlatform = platformFilter === "All" || game.Platform === platformFilter;
            const matchesYear = yearFilter === "All" || String(game.Year_of_Release) === yearFilter;
            const matchesPublisher = publisherFilter === "All" || game.Publisher === publisherFilter;
            return matchesSearch && matchesGenre && matchesPlatform && matchesYear && matchesPublisher;
        });

        result.sort((a, b) =>
            sortOrder === "high"
                ? Number(b.Global_Sales || 0) - Number(a.Global_Sales || 0)
                : Number(a.Global_Sales || 0) - Number(b.Global_Sales || 0)
        );
        return result;
    }, [games, search, genreFilter, platformFilter, yearFilter, publisherFilter, sortOrder]);

    const topGames = useMemo(
        () => [...games].sort((a, b) => Number(b.Global_Sales || 0) - Number(a.Global_Sales || 0)).slice(0, 10),
        [games]
    );

    const topGenre = [...genres].sort((a, b) => b.sales - a.sales)[0];
    const topPlatform = [...platforms].sort((a, b) => b.sales - a.sales)[0];
    const topRegion = [...regions].sort((a, b) => b.sales - a.sales)[0];
    const topPublisher = [...publishers].sort((a, b) => b.sales - a.sales)[0];
    const peakYear = [...trends].sort((a, b) => b.sales - a.sales)[0];

    const handleChatSubmit = async (event, suggestedQuestion) => {
        event?.preventDefault();
        const question = (suggestedQuestion || chatInput).trim();
        if (!question || chatLoading) return;

        setChatMessages((previous) => [...previous, { role: "user", content: question }]);
        setChatInput("");
        setChatLoading(true);
        setChatError("");

        try {
            const response = await fetch(`${API_BASE_URL}/api/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ question }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.detail || data.error || "Chat request failed");
            setChatMessages((previous) => [
                ...previous,
                {
                    role: "assistant",
                    content: data.answer || "No answer returned.",
                    sources: data.sources || [],
                },
            ]);
        } catch (error) {
            setChatError(error.message || "Unable to connect to the AI assistant.");
        } finally {
            setChatLoading(false);
        }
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
            if (!response.ok) throw new Error(data.detail || data.error || "Prediction request failed");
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

    const goToPage = (page) => {
        setActivePage(page);
        setSidebarOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const selectStyle = "field-control";
    const game1 = games[Number(selectedGame1)];
    const game2 = games[Number(selectedGame2)];

    const renderAskPage = () => (
        <div className="ask-page">
            <div className="ask-content">
                <div className="ask-logo"><Sparkles size={25} /></div>
                <div className="eyebrow">YOUR VIDEO GAME MARKET INTELLIGENCE ASSISTANT</div>
                <h1 className="ask-title">Ask Me<span>.</span></h1>
                <p className="ask-subtitle">
                    Explore video game sales, discover market trends, and get insights from your dataset.
                </p>

                <form className="ask-form" onSubmit={(event) => handleChatSubmit(event)}>
                    <textarea
                        value={chatInput}
                        onChange={(event) => setChatInput(event.target.value)}
                        placeholder="Ask anything about video game sales..."
                        rows={2}
                        disabled={chatLoading}
                        aria-label="Ask GameScope AI a question"
                    />
                    <button type="submit" className="send-button" disabled={chatLoading || !chatInput.trim()}>
                        {chatLoading ? "Thinking..." : "Ask AI"} <Send size={17} />
                    </button>
                </form>

                <div className="faq-heading"><CircleHelp size={16} /> Frequently asked questions</div>
                <div className="faq-list">
                    {FAQS.map((question) => (
                        <button
                            className="faq-chip"
                            key={question}
                            type="button"
                            onClick={() => handleChatSubmit(null, question)}
                            disabled={chatLoading}
                        >
                            {question}<span>↗</span>
                        </button>
                    ))}
                </div>

                {(chatError || chatMessages.length > 0 || chatLoading) && (
                    <div className="chat-conversation">
                        {chatMessages.map((message, index) => (
                            <div className={`chat-message ${message.role}`} key={`${message.role}-${index}`}>
                                <strong>{message.role === "user" ? "You" : "GameScope AI"}</strong>
                                <p>{message.content}</p>
                                {message.sources?.length > 0 && (
                                    <div className="chat-sources">
                                        <strong>Sources</strong>
                                        {message.sources.map((source, sourceIndex) => (
                                            <span key={sourceIndex}>
                                                {typeof source === "string" ? source : JSON.stringify(source)}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                        {chatLoading && <div className="chat-status">GameScope AI is thinking...</div>}
                        {chatError && <div className="error-message">{chatError}</div>}
                    </div>
                )}
            </div>
            <div className="ask-footnote"><Database size={14} /> Answers are generated using your GameScope data and connected AI assistant.</div>
        </div>
    );

    const renderOverview = () => (
        <>
            <PageHeading eyebrow="YOUR MARKET AT A GLANCE" title="Overview" description="A snapshot of the video game market based on your dataset." />
            {dataError && <div className="notice warning">{dataError}</div>}
            <div className="stats-grid">
                <StatCard label="Total Games" value={overview?.total_games?.toLocaleString?.() ?? overview?.total_games ?? (dataLoading ? "Loading..." : "—")} note="Games in dataset" icon={Gamepad2} />
                <StatCard label="Global Sales" value={overview ? formatSales(overview.total_global_sales) : dataLoading ? "Loading..." : "—"} note="Worldwide recorded sales" icon={TrendingUp} />
                <StatCard label="Platforms" value={overview?.total_platforms ?? (dataLoading ? "Loading..." : "—")} note="Gaming platforms" icon={Gamepad2} />
                <StatCard label="Publishers" value={overview?.total_publishers ?? (dataLoading ? "Loading..." : "—")} note="Unique publishers" icon={Building2} />
            </div>
            <div className="two-column-grid">
                <ChartPanel title="Genre Sales" subtitle="Global sales by game genre (millions)">
                    {genres.length ? (
                        <div className="chart-wrap">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={genres} margin={{ top: 12, right: 12, left: -12, bottom: 35 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#26354d" />
                                    <XAxis dataKey="genre" stroke="#91a0b7" tick={{ fontSize: 10 }} angle={-28} textAnchor="end" interval={0} />
                                    <YAxis stroke="#91a0b7" tick={{ fontSize: 11 }} />
                                    <Tooltip contentStyle={chartTooltipStyle} />
                                    <Bar dataKey="sales" fill="#8b9cfb" radius={[5, 5, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : <EmptyChart />}
                </ChartPanel>
                <ChartPanel title="Regional Performance" subtitle="Sales contribution by region (millions)">
                    {regions.length ? (
                        <div className="chart-wrap">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={regions} margin={{ top: 12, right: 12, left: -12, bottom: 8 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#26354d" />
                                    <XAxis dataKey="region" stroke="#91a0b7" tick={{ fontSize: 11 }} />
                                    <YAxis stroke="#91a0b7" tick={{ fontSize: 11 }} />
                                    <Tooltip contentStyle={chartTooltipStyle} />
                                    <Bar dataKey="sales" fill="#42c6a5" radius={[5, 5, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : <EmptyChart />}
                </ChartPanel>
            </div>
            <div className="insight-strip">
                <div><span>Top genre</span><strong>{topGenre?.genre || "—"}</strong></div>
                <div><span>Leading platform</span><strong>{topPlatform?.platform || "—"}</strong></div>
                <div><span>Top publisher</span><strong>{topPublisher?.publisher || "—"}</strong></div>
                <div><span>Peak sales year</span><strong>{peakYear?.year || "—"}</strong></div>
            </div>
        </>
    );

    const renderTrends = () => (
        <>
            <PageHeading eyebrow="HISTORICAL PERFORMANCE" title="Sales Trends" description="Track how global video game sales have changed across release years." />
            <ChartPanel title="Yearly Global Sales" subtitle="Recorded global sales by release year (millions)" className="full-panel">
                {trends.length ? (
                    <div className="chart-wrap chart-tall">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trends} margin={{ top: 18, right: 22, left: 0, bottom: 10 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#26354d" />
                                <XAxis dataKey="year" stroke="#91a0b7" tick={{ fontSize: 11 }} />
                                <YAxis stroke="#91a0b7" />
                                <Tooltip contentStyle={chartTooltipStyle} />
                                <Line type="monotone" dataKey="sales" stroke="#9b8afb" strokeWidth={3} dot={{ r: 3, fill: "#9b8afb" }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                ) : <EmptyChart />}
            </ChartPanel>
            <div className="stats-grid compact-stats">
                <StatCard label="Peak sales year" value={peakYear?.year ?? "—"} note={peakYear ? formatSales(peakYear.sales) + " recorded sales" : "Based on available data"} icon={TrendingUp} />
                <StatCard label="Years represented" value={trends.length || "—"} note="Years with sales records" icon={BarChart3} />
            </div>
        </>
    );

    const renderRegions = () => (
        <>
            <PageHeading eyebrow="GLOBAL MARKET" title="Regional Insights" description="Understand how video game sales are distributed across regions." />
            <div className="stats-grid compact-stats">
                <StatCard label="Leading region" value={topRegion?.region || "—"} note={topRegion ? formatSales(topRegion.sales) + " sales" : "Regional leader"} icon={Globe} />
                <StatCard label="Regions tracked" value={regions.length || "—"} note="Regions in the dataset" icon={Database} />
            </div>
            <ChartPanel title="Sales by Region" subtitle="Regional global sales comparison (millions)" className="full-panel">
                {regions.length ? (
                    <div className="chart-wrap chart-tall">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={regions} margin={{ top: 18, right: 20, left: 0, bottom: 10 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#26354d" />
                                <XAxis dataKey="region" stroke="#91a0b7" />
                                <YAxis stroke="#91a0b7" />
                                <Tooltip contentStyle={chartTooltipStyle} />
                                <Bar dataKey="sales" fill="#42c6a5" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : <EmptyChart />}
            </ChartPanel>
            <div className="data-list">
                {regions.map((item) => (
                    <div className="data-list-row" key={item.region}>
                        <span>{item.region}</span><strong>{formatSales(item.sales)}</strong>
                    </div>
                ))}
            </div>
        </>
    );

    const renderGames = () => (
        <>
            <PageHeading eyebrow="BEST PERFORMERS" title="Top Games" description="Explore the highest-selling games returned by your Games API." />
            <section className="panel">
                <div className="panel-heading"><div><h2>Top 10 Games</h2><p>Ranked by recorded global sales</p></div></div>
                {topGames.length ? (
                    <div className="table-wrap">
                        <table>
                            <thead><tr><th>Rank</th><th>Game</th><th>Platform</th><th>Genre</th><th>Release year</th><th>Global sales (M)</th></tr></thead>
                            <tbody>
                                {topGames.map((game, index) => (
                                    <tr key={`${game.Name}-${game.Platform}-${index}`}>
                                        <td><span className="rank-pill">{index + 1}</span></td>
                                        <td className="table-strong">{game.Name || "Unknown"}</td>
                                        <td>{game.Platform || "N/A"}</td>
                                        <td>{game.Genre || "N/A"}</td>
                                        <td>{game.Year_of_Release ?? "N/A"}</td>
                                        <td className="sales-value">{formatSales(game.Global_Sales)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : <EmptyChart message={dataLoading ? "Loading games..." : "No game records were returned by the API."} />}
            </section>
            <section className="panel">
                <div className="panel-heading"><div><h2>Games Explorer</h2><p>Search and filter the available game records.</p></div></div>
                <div className="filter-grid">
                    <input className={selectStyle} placeholder="Search game name..." value={search} onChange={(e) => setSearch(e.target.value)} />
                    <select className={selectStyle} value={genreFilter} onChange={(e) => setGenreFilter(e.target.value)}><option value="All">All genres</option>{uniqueValues("Genre").map((v) => <option key={v} value={v}>{v}</option>)}</select>
                    <select className={selectStyle} value={platformFilter} onChange={(e) => setPlatformFilter(e.target.value)}><option value="All">All platforms</option>{uniqueValues("Platform").map((v) => <option key={v} value={v}>{v}</option>)}</select>
                    <select className={selectStyle} value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}><option value="All">All years</option>{uniqueValues("Year_of_Release").map((v) => <option key={v} value={String(v)}>{v}</option>)}</select>
                    <select className={selectStyle} value={publisherFilter} onChange={(e) => setPublisherFilter(e.target.value)}><option value="All">All publishers</option>{uniqueValues("Publisher").map((v) => <option key={v} value={v}>{v}</option>)}</select>
                    <select className={selectStyle} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}><option value="high">Highest sales first</option><option value="low">Lowest sales first</option></select>
                </div>
                <p className="result-count">Showing <strong>{filteredGames.length}</strong> games</p>
                {filteredGames.length ? (
                    <div className="table-wrap">
                        <table>
                            <thead><tr><th>Game name</th><th>Platform</th><th>Genre</th><th>Year</th><th>Publisher</th><th>Global sales (M)</th></tr></thead>
                            <tbody>{filteredGames.map((game, index) => <tr key={`${game.Name}-${game.Platform}-${index}`}><td className="table-strong">{game.Name || "Unknown"}</td><td>{game.Platform || "N/A"}</td><td>{game.Genre || "N/A"}</td><td>{game.Year_of_Release ?? "N/A"}</td><td>{game.Publisher || "N/A"}</td><td className="sales-value">{Number(game.Global_Sales || 0).toFixed(2)}</td></tr>)}</tbody>
                        </table>
                    </div>
                ) : <EmptyChart message={dataLoading ? "Loading games..." : "No games match these filters."} />}
            </section>
        </>
    );

    const renderPublishers = () => (
        <>
            <PageHeading eyebrow="PUBLISHER PERFORMANCE" title="Publishers" description="Compare publishers by their total recorded global sales." />
            <div className="stats-grid compact-stats">
                <StatCard label="Leading publisher" value={topPublisher?.publisher || "—"} note={topPublisher ? formatSales(topPublisher.sales) + " sales" : "Based on available data"} icon={Building2} />
                <StatCard label="Publishers tracked" value={publishers.length || "—"} note="Publisher records returned by API" icon={Database} />
            </div>
            <ChartPanel title="Top Publishers" subtitle="Publisher sales ranking (millions)" className="full-panel">
                {publishers.length ? (
                    <div className="chart-wrap chart-extra-tall">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={publishers.slice(0, 15)} layout="vertical" margin={{ top: 8, right: 22, left: 25, bottom: 8 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#26354d" />
                                <XAxis type="number" stroke="#91a0b7" />
                                <YAxis type="category" dataKey="publisher" stroke="#91a0b7" width={145} tick={{ fontSize: 10 }} />
                                <Tooltip contentStyle={chartTooltipStyle} />
                                <Bar dataKey="sales" fill="#e58ab8" radius={[0, 6, 6, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : <EmptyChart />}
            </ChartPanel>
        </>
    );

    const renderPlatforms = () => (
        <>
            <PageHeading eyebrow="PLATFORM & GENRE PERFORMANCE" title="Platforms & Genres" description="Explore the performance of gaming platforms and game genres." />
            <div className="two-column-grid">
                <ChartPanel title="Platform Sales" subtitle="Global sales by platform (millions)">
                    {platforms.length ? (
                        <div className="chart-wrap chart-extra-tall">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={platforms} layout="vertical" margin={{ top: 8, right: 16, left: 5, bottom: 8 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#26354d" />
                                    <XAxis type="number" stroke="#91a0b7" />
                                    <YAxis type="category" dataKey="platform" stroke="#91a0b7" width={48} tick={{ fontSize: 10 }} />
                                    <Tooltip contentStyle={chartTooltipStyle} />
                                    <Bar dataKey="sales" fill="#e9b65f" radius={[0, 5, 5, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : <EmptyChart />}
                </ChartPanel>
                <ChartPanel title="Genre Sales" subtitle="Global sales by genre (millions)">
                    {genres.length ? (
                        <div className="chart-wrap chart-extra-tall">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={genres} layout="vertical" margin={{ top: 8, right: 16, left: 5, bottom: 8 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#26354d" />
                                    <XAxis type="number" stroke="#91a0b7" />
                                    <YAxis type="category" dataKey="genre" stroke="#91a0b7" width={75} tick={{ fontSize: 10 }} />
                                    <Tooltip contentStyle={chartTooltipStyle} />
                                    <Bar dataKey="sales" fill="#8b9cfb" radius={[0, 5, 5, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : <EmptyChart />}
                </ChartPanel>
            </div>
        </>
    );

    const renderComparison = () => (
        <>
            <PageHeading eyebrow="SIDE-BY-SIDE ANALYSIS" title="Game Comparison" description="Compare two games using the available game records." />
            <section className="panel">
                {games.length < 2 ? <EmptyChart message={dataLoading ? "Loading games for comparison..." : "At least two games are needed for comparison."} /> : (
                    <>
                        <div className="filter-grid comparison-filters">
                            <label>First game<select className={selectStyle} value={selectedGame1} onChange={(e) => setSelectedGame1(e.target.value)}>{games.map((game, index) => <option key={`one-${index}`} value={String(index)}>{game.Name || "Unknown"} ({game.Platform || "N/A"})</option>)}</select></label>
                            <label>Second game<select className={selectStyle} value={selectedGame2} onChange={(e) => setSelectedGame2(e.target.value)}>{games.map((game, index) => <option key={`two-${index}`} value={String(index)}>{game.Name || "Unknown"} ({game.Platform || "N/A"})</option>)}</select></label>
                        </div>
                        {game1 && game2 && (
                            <div className="comparison-grid">
                                {[game1, game2].map((game, index) => (
                                    <div className={`comparison-card ${index === 0 ? "blue" : "green"}`} key={`${game.Name}-${index}`}>
                                        <span>{index === 0 ? "GAME 1" : "GAME 2"}</span>
                                        <h3>{game.Name || "Unknown game"}</h3>
                                        <strong>{formatSales(game.Global_Sales)}</strong>
                                        <small>Global sales</small>
                                    </div>
                                ))}
                            </div>
                        )}
                        {game1 && game2 && (
                            <div className="table-wrap comparison-table">
                                <table><thead><tr><th>Detail</th><th>{game1.Name || "Game 1"}</th><th>{game2.Name || "Game 2"}</th></tr></thead>
                                    <tbody>
                                        {[["Platform", "Platform"], ["Genre", "Genre"], ["Release year", "Year_of_Release"], ["Publisher", "Publisher"], ["Global sales (M)", "Global_Sales"]].map(([label, key]) => (
                                            <tr key={key}><td className="table-strong">{label}</td><td>{key === "Global_Sales" ? Number(game1[key] || 0).toFixed(2) : game1[key] ?? "N/A"}</td><td>{key === "Global_Sales" ? Number(game2[key] || 0).toFixed(2) : game2[key] ?? "N/A"}</td></tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        {game1 && game2 && (
                            <div className="comparison-result">
                                {Number(game1.Global_Sales || 0) === Number(game2.Global_Sales || 0)
                                    ? "Both games have equal recorded global sales."
                                    : `${Number(game1.Global_Sales || 0) > Number(game2.Global_Sales || 0) ? game1.Name : game2.Name} has higher recorded global sales.`}
                            </div>
                        )}
                    </>
                )}
            </section>
        </>
    );

    const renderPrediction = () => (
        <>
            <PageHeading eyebrow="MACHINE LEARNING" title="Sales Prediction" description="Estimate global sales using your trained Random Forest model." />
            <section className="panel prediction-panel">
                <div className="prediction-intro"><div className="prediction-icon"><Brain size={24} /></div><div><h2>Predict global sales</h2><p>Enter game details and ratings to request a model estimate.</p></div></div>
                <form onSubmit={handlePrediction}>
                    <div className="form-grid">
                        <label>Platform<select className={selectStyle} value={predictionPlatform} onChange={(e) => setPredictionPlatform(e.target.value)} required>{uniqueValues("Platform").map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
                        <label>Genre<select className={selectStyle} value={predictionGenre} onChange={(e) => setPredictionGenre(e.target.value)} required>{uniqueValues("Genre").map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
                        <label>Release year<input className={selectStyle} type="number" min="1980" max="2035" value={predictionYear} onChange={(e) => setPredictionYear(e.target.value)} required /></label>
                        <label>Publisher<select className={selectStyle} value={predictionPublisher} onChange={(e) => setPredictionPublisher(e.target.value)} required>{uniqueValues("Publisher").map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
                        <label>Critic score (0–100)<input className={selectStyle} type="number" min="0" max="100" step="1" value={predictionCriticScore} onChange={(e) => setPredictionCriticScore(e.target.value)} required /></label>
                        <label>User score (0–10)<input className={selectStyle} type="number" min="0" max="10" step="0.1" value={predictionUserScore} onChange={(e) => setPredictionUserScore(e.target.value)} required /></label>
                    </div>
                    <button className="primary-button prediction-submit" type="submit" disabled={predictionLoading || !games.length}>
                        {predictionLoading ? "Predicting..." : "Predict Global Sales"} <TrendingUp size={17} />
                    </button>
                </form>
                {predictionError && <div className="notice error">{predictionError}</div>}
                {predictionResult && (
                    <div className="prediction-result">
                        <span>Predicted global sales</span>
                        <strong>{formatSales(predictionResult.predicted_global_sales)}</strong>
                        <p>This is a model estimate, not a guaranteed sales result.</p>
                    </div>
                )}
                <p className="small-note">Note: The model uses Critic Score and User Score as inputs. These ratings may not be available before a game is released, so this is not strictly a pre-release prediction.</p>
            </section>
        </>
    );

    const renderInsights = () => {
        const insightItems = [
            { title: "Leading genre", value: topGenre?.genre, detail: topGenre ? formatSales(topGenre.sales) + " global sales" : "Waiting for data" },
            { title: "Leading platform", value: topPlatform?.platform, detail: topPlatform ? formatSales(topPlatform.sales) + " global sales" : "Waiting for data" },
            { title: "Strongest region", value: topRegion?.region, detail: topRegion ? formatSales(topRegion.sales) + " global sales" : "Waiting for data" },
            { title: "Top publisher", value: topPublisher?.publisher, detail: topPublisher ? formatSales(topPublisher.sales) + " global sales" : "Waiting for data" },
            { title: "Peak sales year", value: peakYear?.year, detail: peakYear ? formatSales(peakYear.sales) + " global sales" : "Waiting for data" },
        ];
        return (
            <>
                <PageHeading eyebrow="DATA-DRIVEN TAKEAWAYS" title="Business Insights" description="Key observations calculated from the historical sales data." />
                <div className="insights-grid">
                    {insightItems.map((item) => <article className="insight-card" key={item.title}><span>{item.title}</span><h2>{item.value || "—"}</h2><p>{item.detail}</p></article>)}
                </div>
                <section className="panel">
                    <div className="panel-heading"><div><h2>Market takeaways</h2><p>Automatically derived from the current dataset summaries.</p></div></div>
                    <ul className="takeaway-list">
                        <li>{topGenre ? `${topGenre.genre} is the highest-selling genre in the available genre summary.` : "Genre data is not available yet."}</li>
                        <li>{topPlatform ? `${topPlatform.platform} leads the available platform sales summary.` : "Platform data is not available yet."}</li>
                        <li>{topRegion ? `${topRegion.region} contributes the largest regional sales total in the summary.` : "Regional data is not available yet."}</li>
                        <li>{peakYear ? `${peakYear.year} is the peak year by recorded global sales in the yearly summary.` : "Yearly trend data is not available yet."}</li>
                    </ul>
                    <p className="small-note">These insights describe historical dataset patterns and do not guarantee future market performance.</p>
                </section>
            </>
        );
    };

    const renderSettings = () => (
        <>
            <PageHeading eyebrow="PREFERENCES & STATUS" title="Settings" description="Refresh dashboard data or reset your current filters." />
            <div className="settings-grid">
                <section className="panel setting-card"><RefreshCw size={22} /><h2>Refresh dashboard data</h2><p>Fetch the latest available data from your connected FastAPI backend.</p><button className="primary-button" onClick={loadDashboardData} disabled={dataLoading}>{dataLoading ? "Refreshing..." : "Refresh data"}</button></section>
                <section className="panel setting-card"><Search size={22} /><h2>Reset game filters</h2><p>Clear the search and restore all Games Explorer filters.</p><button className="secondary-button" onClick={() => { setSearch(""); setGenreFilter("All"); setPlatformFilter("All"); setYearFilter("All"); setPublisherFilter("All"); setSortOrder("high"); goToPage("games"); }}>Reset filters</button></section>
                <section className="panel setting-card"><Database size={22} /><h2>Backend connection</h2><p>Current API base URL</p><code className="api-address">{API_BASE_URL}</code><span className={`connection-state ${dataError ? "offline" : "online"}`}>{dataError ? "Check connection / API responses" : dataLoading ? "Checking connection..." : "Data request completed"}</span></section>
            </div>
        </>
    );

    const pageContent = {
        ask: renderAskPage,
        overview: renderOverview,
        trends: renderTrends,
        regions: renderRegions,
        games: renderGames,
        publishers: renderPublishers,
        platforms: renderPlatforms,
        comparison: renderComparison,
        prediction: renderPrediction,
        insights: renderInsights,
        settings: renderSettings,
    };

    const currentItem = NAV_ITEMS.find((item) => item.id === activePage);

    return (
        <div className="app-shell">
            {sidebarOpen && <button className="mobile-overlay" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />}
            <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
                <div className="brand">
                    <div className="brand-mark"><Gamepad2 size={23} /></div>
                    <div><strong>GameScope</strong><span>MARKET INTELLIGENCE</span></div>
                    <button className="mobile-close" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"><X size={20} /></button>
                </div>

                <nav className="sidebar-nav">
                    {["MAIN", "ANALYTICS", "TOOLS", "OTHER"].map((group) => (
                        <div className="nav-group" key={group}>
                            <div className="nav-label">{group}</div>
                            {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                                const Icon = item.icon;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        className={`nav-item ${activePage === item.id ? "active" : ""}`}
                                        onClick={() => goToPage(item.id)}
                                    >
                                        <Icon size={18} /><span>{item.label}</span>
                                        {activePage === item.id && <span className="active-dot" />}
                                    </button>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-status"><span className="status-dot" /><span>GameScope workspace</span></div>
                    <div className="sidebar-version">VIDEO GAME MARKET INTELLIGENCE</div>
                </div>
            </aside>

            <main className="main-area">
                <header className="topbar">
                    <div className="topbar-left">
                        <button className="menu-toggle" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
                        <div><span className="breadcrumb">GAMESCOPE</span><strong>{currentItem?.label || "Ask Me"}</strong></div>
                    </div>
                    <div className="topbar-right">
                        <span className="data-status"><span className="status-dot" /> Live dataset</span>
                        <div className="topbar-avatar"><Gamepad2 size={18} /></div>
                    </div>
                </header>

                <div className={`page-container ${activePage === "ask" ? "ask-container" : ""}`}>
                    {pageContent[activePage]()}
                </div>
                <footer className="app-footer">GameScope <span>·</span> Video Game Market Intelligence</footer>
            </main>
        </div>
    );
}

export default App;
