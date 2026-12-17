
export default function BlogDetails({ blog, onClose, onEdit }) {
  if (!blog) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <article className="blog-details" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>

        {blog.imageUrl && (
          <img src={blog.imageUrl} alt={blog.title} className="details-image" />
        )}

        <p className="eyebrow">BLOG ARTICLE</p>
        <h2>{blog.title}</h2>
        <p className="blog-author">Written by {blog.author}</p>

        <div className="details-content">{blog.content}</div>

        {blog.videoUrl && (
          <div className="video-wrapper">
            <iframe src={blog.videoUrl} title={blog.title} allowFullScreen />
          </div>
        )}

        <button className="primary-button" onClick={() => onEdit(blog)}>
          Edit Blog
        </button>
      </article>
    </div>
  );
}
