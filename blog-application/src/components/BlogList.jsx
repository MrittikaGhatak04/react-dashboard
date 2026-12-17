
export default function BlogList({ blogs, onView, onEdit, onDelete }) {
  if (!blogs.length) {
    return (
      <div className="empty-state">
        <h3>No Blogs Available</h3>
        <p>Create your first blog post!</p>
      </div>
    );
  }

  return (
    <div className="blog-grid">
      {blogs.map(blog => (
        <article className="blog-card" key={blog.id}>
          {blog.imageUrl && (
            <img src={blog.imageUrl} alt={blog.title}
              className="blog-image"
              onError={e => { e.currentTarget.style.display = "none"; }} />
          )}

          <div className="blog-card-body">
            <p className="blog-date">
              {blog.createdAt ? new Date(blog.createdAt).toLocaleDateString() : ""}
            </p>
            <h3>{blog.title}</h3>
            <p className="blog-author">By {blog.author}</p>
            <p className="blog-excerpt">
              {blog.content.length > 140
                ? blog.content.slice(0, 140) + "..."
                : blog.content}
            </p>

            <div className="card-actions">
              <button className="view-button" onClick={() => onView(blog)}>View</button>
              <button className="edit-button" onClick={() => onEdit(blog)}>Edit</button>
              <button className="delete-button" onClick={() => onDelete(blog.id)}>Delete</button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
