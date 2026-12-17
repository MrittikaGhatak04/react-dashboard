function MovieDetails({ movie, onClose, favorite, onFavorite }) {
  if (movie.loading || movie.error) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content message-modal" onClick={(e) => e.stopPropagation()}>
          <button className="modal-close" onClick={onClose}>✕</button>
          {movie.loading ? (
            <>
              <div className="spinner"></div>
              <p>Loading movie details...</p>
            </>
          ) : (
            <p>{movie.error}</p>
          )}
        </div>
      </div>
    );
  }

  const poster =
    movie.Poster && movie.Poster !== "N/A" ? movie.Poster : null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>

        <div className="details-layout">
          <div className="details-poster">
            {poster ? (
              <img src={poster} alt={movie.Title} />
            ) : (
              <div className="poster-placeholder">
                <span>🎬</span>
                <p>No Poster Available</p>
              </div>
            )}
          </div>

          <div className="details-info">
            <p className="eyebrow">MOVIE DETAILS</p>
            <h2>{movie.Title}</h2>

            <div className="details-meta">
              <span>{movie.Year}</span>
              <span>{movie.Rated}</span>
              <span>{movie.Runtime}</span>
            </div>

            <div className="rating-panel">
              <span className="rating-star">★</span>
              <div>
                <strong>{movie.imdbRating || "N/A"}/10</strong>
                <small>IMDb Rating</small>
              </div>
            </div>

            <p className="movie-plot">
              {movie.Plot && movie.Plot !== "N/A"
                ? movie.Plot
                : "No plot information available."}
            </p>

            <div className="detail-item">
              <strong>Genre</strong>
              <span>{movie.Genre || "N/A"}</span>
            </div>

            <div className="detail-item">
              <strong>Director</strong>
              <span>{movie.Director || "N/A"}</span>
            </div>

            <div className="detail-item">
              <strong>Actors</strong>
              <span>{movie.Actors || "N/A"}</span>
            </div>

            <div className="detail-item">
              <strong>Language</strong>
              <span>{movie.Language || "N/A"}</span>
            </div>

            <div className="detail-item">
              <strong>Released</strong>
              <span>{movie.Released || "N/A"}</span>
            </div>

            <button
              className={`primary-button favorite-action ${favorite ? "is-saved" : ""}`}
              onClick={() => onFavorite(movie)}
            >
              {favorite ? "♥ Remove from Favorites" : "♡ Add to Favorites"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MovieDetails;