
import { useEffect, useState } from "react";
import api from "./api";

interface GoogleForm {
  form_id: string;
  title: string;
  is_active: boolean;
  sync_status: string;
  last_synced_at: string | null;
}

function App() {
  const [forms, setForms] = useState<GoogleForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchForms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/integrations/google/forms/");

      setForms(response.data.forms);
    } catch (err) {
      console.error("Failed to fetch Google Forms:", err);
      setError("Unable to load Google Forms. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForms();
  }, []);

  return (
    <div className="app">
      <header className="header">
        <h1>Resume Filter</h1>
        <p>Manage your Google Forms and candidate applications.</p>
      </header>

      <main className="main">
        <div className="section-header">
          <h2>Connected Google Forms</h2>
          <button onClick={fetchForms}>Refresh</button>
        </div>

        {loading && <p>Loading forms...</p>}

        {error && <p className="error">{error}</p>}

        {!loading && !error && forms.length === 0 && (
          <p>No Google Forms registered yet.</p>
        )}

        {!loading && !error && forms.length > 0 && (
          <div className="forms-list">
            {forms.map((form) => (
              <div className="form-card" key={form.form_id}>
                <div>
                  <h3>{form.title}</h3>
                  <p>Status: {form.sync_status}</p>
                  <p>
                    Last synced:{" "}
                    {form.last_synced_at
                      ? new Date(form.last_synced_at).toLocaleString()
                      : "Never"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
