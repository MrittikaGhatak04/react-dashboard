
import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import BlogForm from "./components/BlogForm";
import BlogList from "./components/BlogList";
import BlogDetails from "./components/BlogDetails";
import "./App.css";

const API_URL = "http://localhost:5000/blogs";

export default function App() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [editingBlog, setEditingBlog] = useState(null);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [message, setMessage] = useState("");

  const fetchBlogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get(API_URL);
      setBlogs(response.data);
    } catch {
      setError("Unable to fetch blogs. Check whether JSON Server is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  async function handleSubmit(formData) {
    try {
      setError("");
      setMessage("");

      if (editingBlog) {
        const response = await axios.put(`${API_URL}/${editingBlog.id}`, {
          ...editingBlog,
          ...formData,
          updatedAt: new Date().toISOString()
        });

        setBlogs(prev => prev.map(blog =>
          blog.id === editingBlog.id ? response.data : blog
        ));
        setEditingBlog(null);
        setMessage("Blog updated successfully!");
      } else {
        const response = await axios.post(API_URL, {
          ...formData,
          createdAt: new Date().toISOString()
        });

        setBlogs(prev => [response.data, ...prev]);
        setMessage("Blog published successfully!");
      }
    } catch {
      setError("Unable to save blog. Please try again.");
      throw new Error("Save failed");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;

    try {
      setError("");
      await axios.delete(`${API_URL}/${id}`);
      setBlogs(prev => prev.filter(blog => blog.id !== id));

      if (selectedBlog?.id === id) setSelectedBlog(null);
      if (editingBlog?.id === id) setEditingBlog(null);

      setMessage("Blog deleted successfully!");
    } catch {
      setError("Unable to delete blog. Please try again.");
    }
  }

  function handleEdit(blog) {
    setEditingBlog(blog);
    setSelectedBlog(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const filteredBlogs = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return blogs;

    return blogs.filter(blog =>
      [blog.title, blog.author, blog.content].some(field =>
        (field || "").toLowerCase().includes(keyword)
      )
    );
  }, [blogs, search]);

  return (
    <div className="app">
      <header className="navbar">
        <a href="/" className="brand">
          <span className="brand-logo">B.</span>
          INK & STORIES
        </a>
        <span className="nav-caption">YOUR PERSONAL BLOG SPACE</span>
      </header>

      <main className="container">
        <section className="hero">
          <p className="eyebrow">THOUGHTS. STORIES. IDEAS.</p>
          <h1>Every story<br />deserves a <span>space.</span></h1>
          <p className="hero-description">Write, share, and explore ideas that matter.</p>
        </section>

        {message && (
          <div className="success-message">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
            <button onClick={fetchBlogs}>Retry</button>
          </div>
        )}

        <section className="workspace">
          <div>
            <BlogForm
              onSubmit={handleSubmit}
              editingBlog={editingBlog}
              onCancel={() => setEditingBlog(null)}
            />
          </div>

          <div className="posts-column">
            <div className="section-heading">
              <div>
                <p className="eyebrow">THE COLLECTION</p>
                <h2>Latest Stories</h2>
              </div>
              <span className="post-count">{blogs.length} POSTS</span>
            </div>

            <div className="search-box">
              <span>⌕</span>
              <input type="search" placeholder="Search blogs..."
                value={search} onChange={e => setSearch(e.target.value)} />
              {search && <button onClick={() => setSearch("")}>Clear</button>}
            </div>

            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading blogs...</p>
              </div>
            ) : (
              <BlogList
                blogs={filteredBlogs}
                onView={setSelectedBlog}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            )}
          </div>
        </section>
      </main>

      <BlogDetails
        blog={selectedBlog}
        onClose={() => setSelectedBlog(null)}
        onEdit={handleEdit}
      />

      <footer className="footer">
        INK & STORIES — A PLACE FOR EVERY POINT OF VIEW.
      </footer>
    </div>
  );
}
