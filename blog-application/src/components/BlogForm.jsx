
import { useEffect, useState } from "react";

const initialForm = {
  title: "",
  author: "",
  content: "",
  imageUrl: "",
  videoUrl: ""
};

function countWords(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export default function BlogForm({ onSubmit, editingBlog, onCancel }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(editingBlog ? {
      title: editingBlog.title || "",
      author: editingBlog.author || "",
      content: editingBlog.content || "",
      imageUrl: editingBlog.imageUrl || "",
      videoUrl: editingBlog.videoUrl || ""
    } : initialForm);
    setError("");
  }, [editingBlog]);

  const words = countWords(form.content);

  function handleChange(e) {
    const { name, value } = e.target;

    if (name === "content" && countWords(value) > 1000) {
      setError("Maximum 1000 words allowed.");
      return;
    }

    setError("");
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.title.trim() || !form.author.trim() || !form.content.trim()) {
      setError("Please fill all required fields.");
      return;
    }

    try {
      setSaving(true);
      await onSubmit(form);
      setForm(initialForm);
      setError("");
    } catch {
      setError("Unable to save blog. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="blog-form" onSubmit={handleSubmit}>
      <p className="eyebrow">CREATE YOUR STORY</p>
      <h2>{editingBlog ? "Edit Blog" : "Write a Blog"}</h2>

      <label>Blog Title *</label>
      <input name="title" value={form.title} onChange={handleChange}
        placeholder="Enter blog title" maxLength={120} required />

      <label>Author Name *</label>
      <input name="author" value={form.author} onChange={handleChange}
        placeholder="Enter author name" required />

      <label>Blog Content *</label>
      <textarea name="content" value={form.content} onChange={handleChange}
        placeholder="Write your blog..." rows="8" required />

      <div className="word-counter">
        <span>Maximum 1000 words</span>
        <span>{words}/1000</span>
      </div>

      <label>Image URL (Optional)</label>
      <input type="url" name="imageUrl" value={form.imageUrl}
        onChange={handleChange} placeholder="https://example.com/image.jpg" />

      <label>Video Embed URL (Optional)</label>
      <input type="url" name="videoUrl" value={form.videoUrl}
        onChange={handleChange} placeholder="https://www.youtube.com/embed/VIDEO_ID" />

      {error && <p className="form-error">{error}</p>}

      <button className="primary-button" type="submit" disabled={saving}>
        {saving ? "Saving..." : editingBlog ? "Save Changes" : "Publish Blog"}
      </button>

      {editingBlog && (
        <button type="button" className="cancel-button" onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}
