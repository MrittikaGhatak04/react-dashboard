import { useEffect, useState } from "react";
import MovieCard from "./components/MovieCard";
import MovieDetails from "./components/MovieDetails";
import Pagination from "./components/Pagination";
import "./App.css";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const API_URL = "https://www.omdbapi.com/";

function App() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [movies, setMovies] = useState([]);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("movie_favorites")) || [];
    } catch {
      return [];
    }
  });
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showFavorites, setShowFavorites] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    localStorage.setItem("movie_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    if (showFavorites || !debouncedSearch) {
      setMovies([]);
      setTotalResults(0);
      setError("");
      return;
    }

    const controller = new AbortController();

    async function fetchMovies() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(
            debouncedSearch
          )}&type=movie&page=${page}`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (data.Response === "True") {
          setMovies(data.Search || []);
          setTotalResults(Number(data.totalResults) || 0);
        } else {
          setMovies([]);
          setTotalResults(0);
          setError(data.Error || "No movies found.");
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Unable to fetch movies. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMovies();

    return () => controller.abort();
  }, [debouncedSearch, page, showFavorites]);

  const toggleFavorite = (movie) => {
    setFavorites((previous) => {
      const alreadySaved = previous.some(
        (item) => item.imdbID === movie.imdbID
      );

      if (alreadySaved) {
        return previous.filter((item) => item.imdbID !== movie.imdbID);
      }

      return [...previous, movie];
    });
  };

  const isFavorite = (movie) =>
    favorites.some((item) => item.imdbID === movie.imdbID);

  const openMovieDetails = async (movie) => {
    setSelectedMovie({ loading: true });

    try {
      const response = await fetch(
        `${API_URL}?apikey=${API_KEY}&i=${movie.imdbID}&plot=full`
      );

      const data = await response.json();

      if (data.Response === "True") {
        setSelectedMovie(data);
      } else {
        setSelectedMovie({
          error: data.Error || "Unable to load movie details.",
        });
      }
    } catch {
      setSelectedMovie({
        error: "Unable to load movie details. Please try again.",
      });
    }
  };

  const totalPages = Math.ceil(totalResults / 10);

  return (
    <div className="app">
      <header className="header">
        <a className="logo" href="/">
          <span className="logo-icon">M</span>
          Movie<span>Vault</span>
        </a>

        <button
          className={`favorites-nav ${showFavorites ? "active" : ""}`}
          onClick={() => {
            setShowFavorites(!showFavorites);
            setPage(1);
          }}
        >
          ♥ Favorites <span>{favorites.length}</span>
        </button>
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow">YOUR CINEMA DISCOVERY</p>
          <h1>
            Discover your next
            <br />
            <span>favorite movie.</span>
          </h1>
          <p className="hero-description">
            Search movies, explore details, discover ratings and save your
            favorites.
          </p>

          <div className="search-box">
            <span className="search-icon">⌕</span>
            <input
              type="text"
              placeholder="Search for movies..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowFavorites(false);
              }}
            />
            {search && (
              <button
                className="clear-search"
                onClick={() => setSearch("")}
              >
                ✕
              </button>
            )}
          </div>

          <p className="search-hint">Search by movie title</p>
        </section>

        <section className="results-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">MOVIE COLLECTION</p>
              <h2>
                {showFavorites
                  ? "Your Favorites"
                  : debouncedSearch
                  ? "Search Results"
                  : "Start Exploring"}
              </h2>
            </div>

            {!showFavorites && totalResults > 0 && (
              <span className="result-count">
                {totalResults} movies found
              </span>
            )}
          </div>

          {showFavorites ? (
            favorites.length > 0 ? (
              <div className="movie-grid">
                {favorites.map((movie) => (
                  <MovieCard
                    key={movie.imdbID}
                    movie={movie}
                    favorite={true}
                    onFavorite={toggleFavorite}
                    onDetails={openMovieDetails}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">♡</div>
                <h3>No favorites yet</h3>
                <p>Save movies you love and find them here.</p>
                <button
                  className="primary-button"
                  onClick={() => setShowFavorites(false)}
                >
                  Explore Movies
                </button>
              </div>
            )
          ) : loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Finding movies...</p>
            </div>
          ) : error ? (
            <div className="empty-state">
              <div className="empty-icon">!</div>
              <h3>{error}</h3>
              <p>Try another movie title.</p>
            </div>
          ) : movies.length > 0 ? (
            <>
              <div className="movie-grid">
                {movies.map((movie) => (
                  <MovieCard
                    key={movie.imdbID}
                    movie={movie}
                    favorite={isFavorite(movie)}
                    onFavorite={toggleFavorite}
                    onDetails={openMovieDetails}
                  />
                ))}
              </div>

              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">⌕</div>
              <h3>Find something worth watching</h3>
              <p>Enter a movie title above to begin your search.</p>
            </div>
          )}
        </section>
      </main>

      <footer>
        <p>
          MovieVault <span>•</span> Powered by OMDb API
        </p>
      </footer>

      {selectedMovie && (
        <MovieDetails
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          favorite={
            selectedMovie.imdbID
              ? isFavorite(selectedMovie)
              : false
          }
          onFavorite={toggleFavorite}
        />
      )}
    </div>
  );
}

export default App;