
import { useEffect, useState } from "react";
import api from "./api";
import AuthPage from "./AuthPage";
import "./App.css";

interface GoogleForm {
  form_id: string;
  title: string;
  is_active: boolean;
  sync_status: string;
  last_synced_at: string | null;
}


interface Candidate {
  candidate_id: number;
  name: string | null;
  email: string | null;
  phone: string | null;
  relevance_score: number;
}

declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

function Dashboard() {  
  const [forms, setForms] = useState<GoogleForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [syncingForms, setSyncingForms] = useState<Set<string>>(
    new Set()
  );
  const [syncMessages, setSyncMessages] = useState<
    Record<string, string>
  >({});
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [selectedFormId, setSelectedFormId] = useState("");
  const [rankingLoading, setRankingLoading] = useState(false);
  const [rankingError, setRankingError] = useState("");
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobMessage, setJobMessage] = useState("");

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

  const openGooglePicker = async () => {
    try {
      setPickerLoading(true);
      setError("");
      setMessage("");

      const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;
      const projectNumber = import.meta.env.VITE_GOOGLE_PROJECT_NUMBER;

      if (!apiKey || !projectNumber) {
        throw new Error("Google Picker configuration is missing.");
      }

      // Get a fresh Google access token from Django.
      const tokenResponse = await api.get(
        "/integrations/google/picker/token/"
      );
      const accessToken = tokenResponse.data.access_token;

      // Load Google API script if it isn't already loaded.
      if (!window.gapi) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://apis.google.com/js/api.js";
          script.async = true;
          script.defer = true;
          script.onload = () => resolve();
          script.onerror = () =>
            reject(new Error("Unable to load Google API."));
          document.body.appendChild(script);
        });
      }

      // Load the Google Picker module.
      await new Promise<void>((resolve) => {
        window.gapi.load("picker", {
          callback: resolve,
        });
      });

      const view = new window.google.picker.DocsView(
        window.google.picker.ViewId.DOCS
      );

      view.setIncludeFolders(false);
      view.setMimeTypes("application/vnd.google-apps.form");

      const picker = new window.google.picker.PickerBuilder()
        .setAppId(projectNumber)
        .setDeveloperKey(apiKey)
        .setOAuthToken(accessToken)
        .setOrigin(window.location.origin)
        .addView(view)
        .setTitle("Select a Google Form")
        .setCallback(async (data: any) => {
          if (data.action !== window.google.picker.Action.PICKED) {
            return;
          }

          const selectedForm = data.docs?.[0];

          if (!selectedForm?.id) {
            setError("Could not identify the selected Google Form.");
            return;
          }

          try {
            setPickerLoading(true);

            const googleFormUrl =
              `https://docs.google.com/forms/d/${selectedForm.id}/edit`;

            await api.post("/integrations/google/forms/register/", {
              google_form_url: googleFormUrl,
            });

            setMessage(
              `"${selectedForm.name}" was registered successfully.`
            );

            await fetchForms();
          } catch (err: any) {
            console.error("Form registration failed:", err);
            setError(
              err.response?.data?.error ||
                "Unable to register the selected Google Form."
            );
          } finally {
            setPickerLoading(false);
          }
        })
        .build();

      picker.setVisible(true);
    } catch (err: any) {
      console.error("Google Picker failed:", err);
      setError(
        err.response?.data?.error ||
          err.message ||
          "Unable to open Google Picker."
      );
      setPickerLoading(false);
    }
  };

  // Synchronize responses from a specific Google Form.
  const syncForm = async (formId: string) => {
    try {
      setSyncingForms((prev) => new Set(prev).add(formId));

      setSyncMessages((prev) => ({
        ...prev,
        [formId]: "",
      }));

      const response = await api.post(
        `/integrations/google/forms/${formId}/sync/`
      );

      const stats = response.data.stats;

      setSyncMessages((prev) => ({
        ...prev,
        [formId]: `Sync completed! ${stats.responses_seen} responses checked, ${stats.candidates_created} new candidates created, ${stats.resumes_processed} resumes processed, ${stats.resumes_skipped} skipped.`,
      }));

      await fetchForms();
    } catch (err: any) {
      console.error("Form synchronization failed:", err);

      setSyncMessages((prev) => ({
        ...prev,
        [formId]:
          err.response?.data?.error ||
          err.response?.data?.detail ||
          "Synchronization failed. Please try again.",
      }));
    } finally {
      setSyncingForms((prev) => {
        const updated = new Set(prev);
        updated.delete(formId);
        return updated;
      });
    }
  };
  const rankCandidates = async (event: React.FormEvent) => {
  event.preventDefault();

  try {
    setRankingLoading(true);
    setRankingError("");
    setJobMessage("");
    setCandidates([]);

    const response = await api.post("/jobs/", {
      title: jobTitle,
      job_description: jobDescription,
      form_id: selectedFormId,
    });

    setCandidates(response.data.candidates);
    setJobMessage(
      `Found ${response.data.total_candidates} relevant candidates.`
    );
  } catch (err: any) {
    console.error("Candidate ranking failed:", err);
    setRankingError(
      err.response?.data?.error ||
        err.response?.data?.detail ||
        "Unable to rank candidates. Please try again."
    );
  } finally {
    setRankingLoading(false);
  }
  };
  const handleLogout = async () => {
    try {
      await api.post("/auth/logout/");
      window.location.reload();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Resume Filter</h1>
        <p>Manage your Google Forms and candidate applications.</p>

        <button onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="main">
        <div className="section-header">
          <h2>Connected Google Forms</h2>

          <div>
            <button
              onClick={openGooglePicker}
              disabled={pickerLoading}
            >
              {pickerLoading ? "Please wait..." : "Select Google Form"}
            </button>

            <button onClick={fetchForms} disabled={loading}>
              Refresh
            </button>
          </div>
        </div>

        {message && <p>{message}</p>}
        {loading && <p>Loading forms...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && forms.length === 0 && (
          <p>No Google Forms registered yet.</p>
        )}

        {!loading && forms.length > 0 && (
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

                  <button
                    onClick={() => syncForm(form.form_id)}
                    disabled={
                      syncingForms.has(form.form_id) ||
                      !form.is_active
                    }
                  >
                    {syncingForms.has(form.form_id)
                      ? "Syncing..."
                      : "Sync Now"}
                  </button>

                  {syncMessages[form.form_id] && (
                    <p>{syncMessages[form.form_id]}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Job Description and Candidate Ranking */}
        <section className="job-section">
          <h2>Find Matching Candidates</h2>

          <form onSubmit={rankCandidates}>
            <div>
              <label>Select Google Form</label>
              <select
                value={selectedFormId}
                onChange={(e) => setSelectedFormId(e.target.value)}
                required
              >
                <option value="">Choose a Google Form</option>
                {forms
                  .filter((form) => form.is_active)
                  .map((form) => (
                    <option
                      key={form.form_id}
                      value={form.form_id}
                    >
                      {form.title}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label>Job Title</label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Backend Engineer"
                required
              />
            </div>

            <div>
              <label>Job Description</label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Enter the job description and required skills..."
                rows={7}
                required
              />
            </div>

            <button
              type="submit"
              disabled={rankingLoading || !selectedFormId}
            >
              {rankingLoading
                ? "Finding Candidates..."
                : "Find Top 100 Candidates"}
            </button>
          </form>

          {jobMessage && <p>{jobMessage}</p>}
          {rankingError && (
            <p className="error">{rankingError}</p>
          )}

          {candidates.length > 0 && (
            <div className="candidate-results">
              <h2>Ranked Candidates</h2>

              {candidates.map((candidate, index) => (
                <div
                  className="candidate-card"
                  key={candidate.candidate_id}
                >
                  <h3>
                    #{index + 1}{" "}
                    {candidate.name || "Unnamed Candidate"}
                  </h3>

                  <p>
                    Candidate ID: {candidate.candidate_id}
                  </p>

                  <p>Email: {candidate.email || "Not available"}</p>
                  <p>Phone: {candidate.phone || "Not available"}</p>

                  <p>
                    Relevance Score:{" "}
                    {candidate.relevance_score.toFixed(4)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

      </main>
    </div>
  );
}

export default function App() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  const checkAuthentication = async () => {
    try {
      await api.get("/auth/me/");
      setAuthenticated(true);
    } catch {
      setAuthenticated(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authResult = params.get("auth");

    if (authResult) {
      window.history.replaceState({}, "", window.location.pathname);
    }

    checkAuthentication();
  }, []);

  if (authenticated === null) {
    return <p style={{ textAlign: "center", marginTop: "80px" }}>Checking session...</p>;
  }

  if (!authenticated) {
    return <AuthPage onAuthenticated={() => setAuthenticated(true)} />;
  }

  return <Dashboard />;
}
