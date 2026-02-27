import "./App.css";
import { useState, useEffect } from "react";
import {
  getNotices,
  createNotice,
  updateNotice,
  deleteNoticeApi
} from "./api/noticeApi";

function App() {
  const [notices, setNotices] = useState([]);
  const [form, setForm] = useState({ title: "", content: "" });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const data = await getNotices();
      setNotices(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addNotice = async () => {
    if (!form.title.trim() || !form.content.trim()) return;

    try {
      const newNotice = await createNotice(form);
      setNotices([newNotice, ...notices]);
      setForm({ title: "", content: "" });
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleImportant = async (notice) => {
    try {
      const updated = await updateNotice(notice._id, {
        important: !notice.important
      });

      setNotices(notices.map(n => n._id === updated._id ? updated : n));
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteNotice = async (id) => {
    try {
      await deleteNoticeApi(id);
      setNotices(notices.filter(n => n._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <h2>Loading...</h2>;
  if (error) return <h2>Error: {error}</h2>;

  return (
    <div className="container">
      <h1>Notice Board App</h1>

      <div className="form">
        <input
          name="title"
          placeholder="Notice Title"
          value={form.title}
          onChange={handleChange}
        />
        <input
          name="content"
          placeholder="Notice Content"
          value={form.content}
          onChange={handleChange}
        />
        <button onClick={addNotice}>Add Notice</button>
      </div>

      <ul>
        {notices.map((notice) => (
          <li key={notice._id} className={notice.important ? "important" : ""}>
            <h3>{notice.title}</h3>
            <p>{notice.content}</p>

            <div className="actions">
              <button onClick={() => toggleImportant(notice)}>
                {notice.important ? "Unmark" : "Mark Important"}
              </button>
              <button onClick={() => deleteNotice(notice._id)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;