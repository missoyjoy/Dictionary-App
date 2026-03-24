import { useState, useEffect } from "react";

export default function App() {
  const [word, setWord] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [wordOfDay, setWordOfDay] = useState("");

  // Load localStorage
  useEffect(() => {
    setHistory(JSON.parse(localStorage.getItem("history")) || []);
    setFavorites(JSON.parse(localStorage.getItem("favorites")) || []);
    setDarkMode(JSON.parse(localStorage.getItem("darkMode")) || false);
  }, []);

  useEffect(() => localStorage.setItem("history", JSON.stringify(history)), [history]);
  useEffect(() => localStorage.setItem("favorites", JSON.stringify(favorites)), [favorites]);
  useEffect(() => localStorage.setItem("darkMode", JSON.stringify(darkMode)), [darkMode]);

  // Fetch Word of the Day
  useEffect(() => {
    const fetchWordOfDay = async () => {
      try {
        const res = await fetch("https://random-word-api.herokuapp.com/word");
        const json = await res.json();
        setWordOfDay(json[0]);
      } catch (err) {
        console.error(err);
      }
    };
    fetchWordOfDay();
  }, []);

  const searchWord = async (searchTerm) => {
    const query = searchTerm || word;
    if (!query) return;

    setLoading(true);
    setError("");
    setData(null);
    setSuggestions([]);

    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${query}`);
      if (!res.ok) throw new Error("Word not found");

      const result = await res.json();
      setData(result[0]);

      setHistory(prev => [query, ...prev.filter(w => w !== query)].slice(0, 10));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Online autocomplete
  const fetchSuggestions = async (query) => {
    if (!query) return setSuggestions([]);
    try {
      const res = await fetch(`https://api.datamuse.com/sug?s=${query}&max=5`);
      const json = await res.json();
      setSuggestions(json.map(item => item.word));
    } catch (err) {
      console.error("Autocomplete error:", err);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setWord(value);
    fetchSuggestions(value);
  };

  const toggleFavorite = (word) => {
    setFavorites(prev =>
      prev.includes(word) ? prev.filter(w => w !== word) : [word, ...prev]
    );
  };

  return (
    <div className={`${darkMode ? "bg-gray-900 text-gray-100" : "bg-gradient-to-br from-purple-200 to-indigo-200 text-gray-900"} min-h-screen flex flex-col items-center p-4 md:p-6 transition-colors duration-500`}>

      {/* Dark Mode Toggle */}
      <button
        onClick={() => setDarkMode(!darkMode)}
        className={`mb-4 px-4 py-2 rounded ${darkMode ? "bg-gray-700 text-yellow-400" : "bg-gray-200 text-gray-800"} hover:scale-105 transition`}
      >
        {darkMode ? "🌙 Dark Mode" : "☀️ Light Mode"}
      </button>

      {/* Title */}
      <h1 className="text-3xl md:text-4xl font-bold mb-4 text-center">📖 Dictionary App</h1>

      {/* Word of the Day */}
      {wordOfDay && (
        <div className={`w-full max-w-md mb-4 p-4 rounded-xl shadow-md cursor-pointer transition ${darkMode ? "bg-gray-800 text-gray-100 hover:bg-gray-700" : "bg-white text-gray-900 hover:bg-indigo-100"}`}
             onClick={() => searchWord(wordOfDay)}
        >
          <p className="text-sm mb-1">🌟 Word of the Day</p>
          <h2 className="text-xl font-semibold truncate">{wordOfDay}</h2>
        </div>
      )}

      {/* Search Input with Autocomplete */}
      <div className="relative w-full max-w-md mb-4">
        <input
          type="text"
          value={word}
          onChange={handleInputChange}
          onKeyDown={(e) => e.key === "Enter" && searchWord()}
          placeholder="Enter any word..."
          className={`p-2 border rounded w-full focus:outline-none focus:ring-2 ${
            darkMode
              ? "border-gray-600 focus:ring-gray-500 bg-gray-800 text-gray-100"
              : "border-indigo-400 focus:ring-indigo-500 bg-white text-gray-900"
          }`}
        />
        {suggestions.length > 0 && (
          <ul
            className={`absolute top-full left-0 right-0 border rounded mt-1 z-10 max-h-40 overflow-auto ${
              darkMode ? "bg-gray-800 text-gray-100 border-gray-600" : "bg-white text-gray-900 border-indigo-400"
            }`}
          >
            {suggestions.map((s, i) => (
              <li
                key={i}
                onClick={() => { setWord(s); setSuggestions([]); searchWord(s); }}
                className={`p-2 cursor-pointer truncate hover:${darkMode ? "bg-gray-700" : "bg-indigo-100"} transition`}
              >
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Search History */}
      {history.length > 0 && (
        <div className="mb-4 w-full max-w-md">
          <p className="mb-1 text-sm">🔁 History:</p>
          <div className="flex flex-wrap gap-2">
            {history.map((h, i) => (
              <button
                key={i}
                onClick={() => searchWord(h)}
                className={`px-2 py-1 rounded text-sm transition ${darkMode ? "bg-gray-700 text-gray-200 hover:bg-gray-600" : "bg-indigo-100 text-indigo-700 hover:bg-indigo-200"} truncate`}
              >
                {h}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading / Error */}
      {loading && <p className="text-gray-500 animate-pulse">Loading...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {/* Word Result */}
      {data && (
        <div className="mt-4 p-4 md:p-6 rounded-xl shadow-lg w-full max-w-md animate-fadeIn">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl md:text-2xl font-semibold truncate">{data.word}</h2>
            <button
              onClick={() => toggleFavorite(data.word)}
              className={`text-xl transition ${favorites.includes(data.word) ? "text-yellow-400" : darkMode ? "text-gray-400" : "text-gray-300"}`}
            >
              ★
            </button>
          </div>

          {/* Pronunciation */}
          {data.phonetics && data.phonetics[0] && (
            <div className="mt-1 flex flex-col md:flex-row items-start md:items-center gap-2 text-sm">
              {data.phonetics[0].text && <span>/{data.phonetics[0].text}/</span>}
              {data.phonetics[0].audio && (
                <audio controls className="w-full md:w-32">
                  <source src={data.phonetics[0].audio} type="audio/mpeg" />
                  Your browser does not support audio.
                </audio>
              )}
            </div>
          )}

          {/* Meanings with Highlight */}
          <div className="mt-4 space-y-3">
            {data.meanings.map((meaning, idx) => (
              <div key={idx}>
                <p className="italic text-gray-500">{meaning.partOfSpeech}</p>
                {meaning.definitions.map((def, i) => (
                  <div key={i} className="ml-2 mt-1">
                    <p
                      dangerouslySetInnerHTML={{
                        __html: def.definition.replace(
                          new RegExp(`(${word})`, "gi"),
                          "<span class='bg-yellow-200 dark:bg-yellow-600'>$1</span>"
                        ),
                      }}
                    />
                    {def.example && (
                      <p className="text-sm text-gray-400">Example: {def.example}</p>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Favorites */}
      {favorites.length > 0 && (
        <div className="mt-6 w-full max-w-md">
          <p className="mb-1 text-sm">⭐ Favorites:</p>
          <div className="flex flex-wrap gap-2">
            {favorites.map((f, i) => (
              <button
                key={i}
                onClick={() => searchWord(f)}
                className={`px-2 py-1 rounded text-sm transition ${darkMode ? "bg-gray-700 text-gray-200 hover:bg-gray-600" : "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"} truncate`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Fade-in animation */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.5s ease-in-out; }
      `}</style>
    </div>
  );
}

