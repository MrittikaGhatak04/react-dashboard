function MovieCard({ movie, favorite, onFavorite, onDetails }) {
  const poster =
    movie.Poster && movie.Poster !== "N/A" ? movie.Poster : null;

  return (
    <article className="movie-card">
      <div className="poster-container" onClick={() => onDetails(movie)}>
        {poster ? (
          <img src={poster} alt={movie.Title} className="movie-poster" />
        ) : (
          <div className="poster-placeholder">
            <span>🎬</span>
            <p>No Poster Available</p>
          </div>
        )}

        <span className="movie-type">{movie.Type || "Movie"}</span>
      </div>

      <div className="movie-info">
        <div className="movie-title-row">
          <h3>{movie.Title}</h3>
          <button
            className={`favorite-button ${favorite ? "saved" : ""}`}
            onClick={() => onFavorite(movie)}
            aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          >
            {favorite ? "♥" : "♡"}
          </button>
        </div>

        <div className="movie-meta">
          <span>{movie.Year}</span>
          <span className="meta-dot">•</span>
          <span>{movie.Type}</span>
        </div>

        <button className="details-button" onClick={() => onDetails(movie)}>
          View Details <span>↗</span>
        </button>
      </div>
    </article>
  );
}

export default MovieCard;