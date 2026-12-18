

// // import { useEffect, useState } from "react";
// // import api from "./api";
// // import AuthPage from "./AuthPage";
// // import "./App.css";
// // import jdLogo from "./assets/jd_logo.png";

// // interface GoogleForm {
// //   form_id: string;
// //   title: string;
// //   is_active: boolean;
// //   sync_status: string;
// //   last_synced_at: string | null;
// //   created_at: string;
// // }
// // interface SyncProgress {
// //   sync_status: string;
// //   sync_stage: string;
// //   sync_total: number;
// //   sync_processed: number;
// //   sync_skipped: number;
// //   sync_error: string | null;
// // }


// // interface JobSearch {
// //   job_id: number;
// //   title: string;
// //   created_at: string;
// //   total_candidates: number;
// // }


// // interface Candidate {
// //   candidate_id: number;
// //   name: string | null;
// //   email: string | null;
// //   phone: string | null;
// //   relevance_score: number;
// // }


// // interface CandidateAnswer {
// //   questionId?: string;
// //   textAnswers?: {
// //     answers?: { value: string }[];
// //   };
// //   fileUploadAnswers?: {
// //     answers?: {
// //       fileId: string;
// //       fileName?: string;
// //       mimeType?: string;
// //     }[];
// //   };
// // }

// // interface CandidateDetails {
// //   candidate: Candidate;
// //   form_title: string;
// //   response: {
// //     responseId?: string;
// //     createTime?: string;
// //     lastSubmittedTime?: string;
// //     respondentEmail?: string;
// //     answers?: Record<string, CandidateAnswer>;
// //   };
// //   question_titles: Record<string, string>;
// //   resumes: {
// //     id: number;
// //     file_name: string;
// //     google_drive_file_id: string | null;
// //   }[];
// // }


// // declare global {
// //   interface Window {
// //     gapi: any;
// //     google: any;
// //   }
// // }

// // function Dashboard() {
// //   const [forms, setForms] = useState<GoogleForm[]>([]);
// //   const [loading, setLoading] = useState(true);
// //   const [pickerLoading, setPickerLoading] = useState(false);
// //   const [error, setError] = useState("");
// //   const [message, setMessage] = useState("");

// //   const [historyExpanded, setHistoryExpanded] = useState(false);
// //   const [selectedFormId, setSelectedFormId] = useState("");

// //   const [syncingForms, setSyncingForms] = useState<Set<string>>(
// //     new Set()
// //   );
// //   const [syncMessages, setSyncMessages] = useState<
// //     Record<string, string>
// //   >({});
// //   const [syncProgress, setSyncProgress] = useState<
// //     Record<string, SyncProgress>
// //   >({});

// //   const [jobTitle, setJobTitle] = useState("");
// //   const [jobDescription, setJobDescription] = useState("");
// //   const [rankingLoading, setRankingLoading] = useState(false);
// //   const [rankingError, setRankingError] = useState("");
// //   const [candidates, setCandidates] = useState<Candidate[]>([]);
// //   const [selectedCandidate, setSelectedCandidate] =
// //    useState<CandidateDetails | null>(null);

// //   const [candidateDetailLoading, setCandidateDetailLoading] =
// //     useState(false);

// //   const [candidateDetailError, setCandidateDetailError] =
// //     useState("");
// //   const [jobMessage, setJobMessage] = useState("");

// //   const selectedForm = forms.find(
// //     (form) => form.form_id === selectedFormId
// //   );


// //   const [recentSearches, setRecentSearches] = useState<JobSearch[]>([]);
// //   const [fullHistory, setFullHistory] = useState<JobSearch[]>([]);
// //   const [historyLoading, setHistoryLoading] = useState(false);
// //   const [historyError, setHistoryError] = useState("");
// //   const [showFullHistory, setShowFullHistory] = useState(false);

// //   const [viewingHistoricalSearch, setViewingHistoricalSearch] = useState(false);
// //   const [historicalJobTitle, setHistoricalJobTitle] = useState("");
// //   const [historicalJobDescription, setHistoricalJobDescription] = useState("");


// //   // const sortedForms = [...forms].sort((a, b) => {
// //   //   const dateA = a.last_synced_at
// //   //     ? new Date(a.last_synced_at).getTime()
// //   //     : 0;
// //   //   const dateB = b.last_synced_at
// //   //     ? new Date(b.last_synced_at).getTime()
// //   //     : 0;

// //   //   return dateB - dateA;
// //   // });

// //   const sortedForms = [...forms].sort((a, b) => {
// //     return (
// //       new Date(b.created_at).getTime() -
// //       new Date(a.created_at).getTime()
// //     );
// //   });

// //   const recentForms = sortedForms.slice(0, 2);
// //   const historyForms = sortedForms.slice(2);

// //   const fetchForms = async () => {
// //     try {
// //       setLoading(true);
// //       setError("");

// //       const response = await api.get("/integrations/google/forms/");
// //       setForms(response.data.forms || []);
// //     } catch (err) {
// //       console.error("Failed to fetch Google Forms:", err);
// //       setError("Unable to load Google Forms. Please check your connection.");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   useEffect(() => {
// //     fetchForms();
// //   }, []);

// //   const openGooglePicker = async () => {
// //     try {
// //       setPickerLoading(true);
// //       setError("");
// //       setMessage("");

// //       const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;
// //       const projectNumber = import.meta.env.VITE_GOOGLE_PROJECT_NUMBER;

// //       if (!apiKey || !projectNumber) {
// //         throw new Error("Google Picker configuration is missing.");
// //       }

// //       const tokenResponse = await api.get(
// //         "/integrations/google/picker/token/"
// //       );
// //       const accessToken = tokenResponse.data.access_token;

// //       if (!window.gapi) {
// //         await new Promise<void>((resolve, reject) => {
// //           const script = document.createElement("script");
// //           script.src = "https://apis.google.com/js/api.js";
// //           script.async = true;
// //           script.defer = true;
// //           script.onload = () => resolve();
// //           script.onerror = () =>
// //             reject(new Error("Unable to load Google API."));
// //           document.body.appendChild(script);
// //         });
// //       }

// //       await new Promise<void>((resolve) => {
// //         window.gapi.load("picker", {
// //           callback: resolve,
// //         });
// //       });

// //       const view = new window.google.picker.DocsView(
// //         window.google.picker.ViewId.DOCS
// //       );

// //       view.setIncludeFolders(false);
// //       view.setMimeTypes("application/vnd.google-apps.form");

// //       const picker = new window.google.picker.PickerBuilder()
// //         .setAppId(projectNumber)
// //         .setDeveloperKey(apiKey)
// //         .setOAuthToken(accessToken)
// //         .setOrigin(window.location.origin)
// //         .addView(view)
// //         .setTitle("Select a Google Form")
// //         .setCallback(async (data: any) => {
// //           if (data.action !== window.google.picker.Action.PICKED) {
// //             return;
// //           }

// //           const selectedGoogleForm = data.docs?.[0];

// //           if (!selectedGoogleForm?.id) {
// //             setError("Could not identify the selected Google Form.");
// //             return;
// //           }

// //           try {
// //             setPickerLoading(true);

// //             const googleFormUrl =
// //               `https://docs.google.com/forms/d/${selectedGoogleForm.id}/edit`;

// //             await api.post("/integrations/google/forms/register/", {
// //               google_form_url: googleFormUrl,
// //             });

// //             setMessage(
// //               `"${selectedGoogleForm.name}" was registered successfully.`
// //             );

// //             await fetchForms();
// //           } catch (err: any) {
// //             console.error("Form registration failed:", err);
// //             setError(
// //               err.response?.data?.error ||
// //                 "Unable to register the selected Google Form."
// //             );
// //           } finally {
// //             setPickerLoading(false);
// //           }
// //         })
// //         .build();

// //       picker.setVisible(true);
// //     } catch (err: any) {
// //       console.error("Google Picker failed:", err);
// //       setError(
// //         err.response?.data?.error ||
// //           err.message ||
// //           "Unable to open Google Picker."
// //       );
// //       setPickerLoading(false);
// //     }
// //   };

// //   // const openWorkspace = (formId: string) => {
// //   //   setSelectedFormId(formId);
// //   //   setJobTitle("");
// //   //   setJobDescription("");
// //   //   setCandidates([]);
// //   //   setJobMessage("");
// //   //   setRankingError("");
// //   //   setError("");
// //   // };

// //   const openWorkspace = (formId: string) => {
// //     setSelectedFormId(formId);
// //     setJobTitle("");
// //     setJobDescription("");
// //     setCandidates([]);
// //     setJobMessage("");
// //     setRankingError("");
// //     setHistoryError("");
// //     setRecentSearches([]);
// //     setFullHistory([]);
// //     setShowFullHistory(false);
// //     setViewingHistoricalSearch(false);
// //     setSelectedCandidate(null);

// //     fetchRecentSearches(formId);
// //   };

// //   const closeWorkspace = () => {
// //     setSelectedFormId("");
// //     setCandidates([]);
// //     setJobMessage("");
// //     setRankingError("");
// //     setError("");
// //   };

// //   // const syncForm = async (formId: string) => {
// //   //   try {
// //   //     setSyncingForms((prev) => new Set(prev).add(formId));

// //   //     setSyncMessages((prev) => ({
// //   //       ...prev,
// //   //       [formId]: "",
// //   //     }));

// //   //     const response = await api.post(
// //   //       `/integrations/google/forms/${formId}/sync/`
// //   //     );

// //   //     const stats = response.data.stats;

// //   //     setSyncMessages((prev) => ({
// //   //       ...prev,
// //   //       [formId]:
// //   //         `Sync completed! ${stats.responses_seen} responses checked, ` +
// //   //         `${stats.candidates_created} new candidates created, ` +
// //   //         `${stats.resumes_processed} resumes processed, ` +
// //   //         `${stats.resumes_skipped} skipped.`,
// //   //     }));

// //   //     await fetchForms();
// //   //   } catch (err: any) {
// //   //     console.error("Form synchronization failed:", err);

// //   //     setSyncMessages((prev) => ({
// //   //       ...prev,
// //   //       [formId]:
// //   //         err.response?.data?.error ||
// //   //         err.response?.data?.detail ||
// //   //         "Synchronization failed. Please try again.",
// //   //     }));
// //   //   } finally {
// //   //     setSyncingForms((prev) => {
// //   //       const updated = new Set(prev);
// //   //       updated.delete(formId);
// //   //       return updated;
// //   //     });
// //   //   }
// //   // };


// //   const syncForm = async (formId: string) => {
// //   let progressInterval: number | undefined;

// //   const fetchProgress = async () => {
// //     try {
// //       const response = await api.get(
// //         `/integrations/google/forms/${formId}/progress/`
// //       );

// //       setSyncProgress((prev) => ({
// //         ...prev,
// //         [formId]: response.data,
// //       }));
// //     } catch (err) {
// //       console.error("Unable to fetch sync progress:", err);
// //     }
// //   };

// //   try {
// //     setSyncingForms((prev) => new Set(prev).add(formId));

// //     setSyncMessages((prev) => ({
// //       ...prev,
// //       [formId]: "",
// //     }));

// //     setSyncProgress((prev) => ({
// //       ...prev,
// //       [formId]: {
// //         sync_status: "SYNCING",
// //         sync_stage: "FETCHING_RESPONSES",
// //         sync_total: 0,
// //         sync_processed: 0,
// //         sync_skipped: 0,
// //         sync_error: null,
// //       },
// //     }));

// //     // Fetch progress immediately and then every 1.5 seconds.
// //     await fetchProgress();

// //     progressInterval = window.setInterval(fetchProgress, 1500);

// //     const response = await api.post(
// //       `/integrations/google/forms/${formId}/sync/`
// //     );

// //     const stats = response.data.stats;

// //     setSyncMessages((prev) => ({
// //       ...prev,
// //       [formId]:
// //         `Sync completed! ${stats.responses_seen} responses checked, ` +
// //         `${stats.candidates_created} new candidates created, ` +
// //         `${stats.resumes_processed} resumes processed, ` +
// //         `${stats.resumes_skipped} skipped.`,
// //     }));

// //     await fetchProgress();
// //     await fetchForms();

// //   } catch (err: any) {
// //     console.error("Form synchronization failed:", err);

// //     setSyncMessages((prev) => ({
// //       ...prev,
// //       [formId]:
// //         err.response?.data?.error ||
// //         err.response?.data?.detail ||
// //         "Synchronization failed. Please try again.",
// //     }));

// //     await fetchProgress();

// //   } finally {
// //     if (progressInterval !== undefined) {
// //       window.clearInterval(progressInterval);
// //     }

// //     setSyncingForms((prev) => {
// //       const updated = new Set(prev);
// //       updated.delete(formId);
// //       return updated;
// //     });
// //   }
// // };
// //   const rankCandidates = async (event: React.FormEvent) => {
// //     event.preventDefault();

// //     if (!selectedForm) return;

// //     try {
// //       setRankingLoading(true);
// //       setRankingError("");
// //       setJobMessage("");
// //       setCandidates([]);

// //       const response = await api.post("/jobs/", {
// //         title: jobTitle,
// //         job_description: jobDescription,
// //         form_id: selectedForm.form_id,
// //       });

// //       setCandidates(response.data.candidates || []);
// //       setJobMessage(
// //         `Found ${response.data.total_candidates} relevant candidates.`
// //       );
// //       setViewingHistoricalSearch(false);
// //       setHistoricalJobTitle("");
// //       setHistoricalJobDescription("");

// //       await fetchRecentSearches(selectedForm.form_id);
// //     } catch (err: any) {
// //       console.error("Candidate ranking failed:", err);
// //       setRankingError(
// //         err.response?.data?.error ||
// //           err.response?.data?.detail ||
// //           "Unable to rank candidates. Please try again."
// //       );
// //     } finally {
// //       setRankingLoading(false);
// //     }
// //   };


// // const fetchRecentSearches = async (formId: string) => {
// //   try {
// //     setHistoryError("");

// //     const response = await api.get(
// //       `/forms/${formId}/jobs/recent/`
// //     );

// //     setRecentSearches(response.data.searches || []);
// //   } catch (err) {
// //     console.error("Unable to load recent searches:", err);
// //     setHistoryError("Unable to load recent searches.");
// //   }
// // };

// // const fetchFullHistory = async () => {
// //   if (!selectedForm) return;

// //   try {
// //     setHistoryLoading(true);
// //     setHistoryError("");

// //     const response = await api.get(
// //       `/forms/${selectedForm.form_id}/jobs/history/`
// //     );

// //     setFullHistory(response.data.searches || []);
// //     setShowFullHistory(true);
// //   } catch (err) {
// //     console.error("Unable to load search history:", err);
// //     setHistoryError("Unable to load full search history.");
// //   } finally {
// //     setHistoryLoading(false);
// //   }
// // };

// // const openHistoricalSearch = async (jobId: number) => {
// //   try {
// //     setHistoryLoading(true);
// //     setHistoryError("");
// //     setSelectedCandidate(null);
// //     setCandidateDetailError("");

// //     const response = await api.get(`/jobs/${jobId}/results/`);

// //     setCandidates(response.data.candidates || []);
// //     setHistoricalJobTitle(response.data.title);
// //     setHistoricalJobDescription(response.data.job_description);
// //     setJobTitle(response.data.title);
// //     setJobDescription(response.data.job_description);

// //     setViewingHistoricalSearch(true);
// //     setShowFullHistory(false);

// //     setJobMessage(
// //       `Showing ${response.data.total_candidates} candidates from the original search.`
// //     );
// //   } catch (err: any) {
// //     console.error("Unable to load historical results:", err);

// //     setHistoryError(
// //       err.response?.data?.error ||
// //       "Unable to load historical search results."
// //     );
// //   } finally {
// //     setHistoryLoading(false);
// //   }
// // };



// // const openCandidateDetails = async (candidateId: number) => {
// //   if (!selectedForm) return;

// //   try {
// //     setCandidateDetailLoading(true);
// //     setCandidateDetailError("");
// //     setSelectedCandidate(null);

// //     const response = await api.get(
// //       `/forms/${selectedForm.form_id}/candidates/${candidateId}/`
// //     );

// //     setSelectedCandidate(response.data);
// //   } catch (err: any) {
// //     console.error("Unable to load candidate details:", err);

// //     setCandidateDetailError(
// //       err.response?.data?.error ||
// //       "Unable to load candidate details."
// //     );
// //   } finally {
// //     setCandidateDetailLoading(false);
// //   }
// // };


// //   const handleLogout = async () => {
// //     try {
// //       await api.post("/auth/logout/");
// //       window.location.reload();
// //     } catch (err) {
// //       console.error("Logout failed:", err);
// //     }
// //   };

// //   const renderFormCard = (form: GoogleForm) => (
// //     <button
// //       type="button"
// //       className="form-card"
// //       key={form.form_id}
// //       onClick={() => openWorkspace(form.form_id)}
// //     >
// //       <div className="form-card-top">
// //         <div className="form-icon">G</div>
// //         <span
// //           className={`status-pill ${
// //             form.is_active ? "status-active" : "status-inactive"
// //           }`}
// //         >
// //           {form.sync_status || "Registered"}
// //         </span>
// //       </div>

// //       <h3>{form.title}</h3>

// //       <p>
// //         {form.last_synced_at
// //           ? `Last synced ${new Date(form.last_synced_at).toLocaleString()}`
// //           : "Not synced yet"}
// //       </p>

// //       <span className="open-form-link">Open workspace →</span>
// //     </button>
// //   );

// //   return (
// //     <div className="app">
// //       <header className="header">
// //         <div className="header-inner">
// //           <div className="brand">
// //             <img className="brand-logo" src={jdLogo} alt="" />
// //             <span>Resume Filter</span>
// //           </div>

// //           <button className="logout-button" onClick={handleLogout}>
// //             Logout
// //           </button>
// //         </div>
// //       </header>

// //       <main className="main">
// //         {!selectedForm ? (
// //           <>
// //             <section className="dashboard-intro">
// //               <div>
// //                 <p className="eyebrow">WORKSPACE</p>
// //                 <h1>Your applications</h1>
// //                 <p>
// //                   Manage your Google Forms and find the right candidates
// //                   for your roles.
// //                 </p>
// //               </div>

// //               <button
// //                 className="primary-button"
// //                 onClick={openGooglePicker}
// //                 disabled={pickerLoading}
// //               >
// //                 {pickerLoading ? "Opening Google Picker..." : "+ Connect a form"}
// //               </button>
// //             </section>

// //             {message && <div className="success-message">{message}</div>}
// //             {error && <div className="error">{error}</div>}

// //             <section className="forms-section">
// //               <div className="section-heading">
// //                 <div>
// //                   <h2>Your forms</h2>
// //                   <p>Open a form to sync applications or rank candidates.</p>
// //                 </div>

// //                 <button
// //                   className="secondary-button"
// //                   onClick={fetchForms}
// //                   disabled={loading}
// //                 >
// //                   {loading ? "Refreshing..." : "Refresh"}
// //                 </button>
// //               </div>

// //               {loading ? (
// //                 <div className="empty-state">Loading your forms...</div>
// //               ) : forms.length === 0 ? (
// //                 <div className="empty-state">
// //                   <div className="empty-icon">+</div>
// //                   <h3>No forms connected yet</h3>
// //                   <p>
// //                     Connect a Google Form to start syncing applications
// //                     and finding matching candidates.
// //                   </p>
// //                   <button
// //                     className="primary-button"
// //                     onClick={openGooglePicker}
// //                     disabled={pickerLoading}
// //                   >
// //                     Connect your first form
// //                   </button>
// //                 </div>
// //               ) : (
// //                 <>
// //                   <div className="forms-list">
// //                     {recentForms.map(renderFormCard)}
// //                   </div>

// //                   {historyForms.length > 0 && (
// //                     <section className="history-section">
// //                       <button
// //                         className="history-toggle"
// //                         onClick={() => setHistoryExpanded(!historyExpanded)}
// //                         aria-expanded={historyExpanded}
// //                       >
// //                         <span>
// //                           <strong>History</strong>
// //                           <small>
// //                             {historyForms.length} older{" "}
// //                             {historyForms.length === 1 ? "form" : "forms"}
// //                           </small>
// //                         </span>
// //                         <span className="history-action">
// //                           {historyExpanded ? "Show less ↑" : "Show more ↓"}
// //                         </span>
// //                       </button>

// //                       {historyExpanded && (
// //                         <div className="forms-list history-list">
// //                           {historyForms.map(renderFormCard)}
// //                         </div>
// //                       )}
// //                     </section>
// //                   )}
// //                 </>
// //               )}
// //             </section>
// //           </>
// //         ) : (
// //           <section className="workspace">
// //             <button
// //               className="back-button"
// //               onClick={closeWorkspace}
// //             >
// //               ← Back to forms
// //             </button>

// //             <div className="workspace-heading">
// //               <div>
// //                 <p className="eyebrow">FORM WORKSPACE</p>
// //                 <h1>{selectedForm.title}</h1>
// //                 <p>
// //                   Manage applications collected through this Google Form.
// //                 </p>
// //               </div>

// //               <span
// //                 className={`status-pill ${
// //                   selectedForm.is_active
// //                     ? "status-active"
// //                     : "status-inactive"
// //                 }`}
// //               >
// //                 {selectedForm.sync_status || "Registered"}
// //               </span>
// //             </div>

// //             <div className="workspace-grid">
// //               <section className="workspace-card sync-card">
// //                 <div className="card-icon">↻</div>
// //                 <h2>Synchronize applications</h2>
// //                 <p>
// //                   Fetch the latest responses and process newly submitted
// //                   resumes from this form.
// //                 </p>

// //                 <p className="last-synced">
// //                   Last synced:{" "}
// //                   {selectedForm.last_synced_at
// //                     ? new Date(selectedForm.last_synced_at).toLocaleString()
// //                     : "Never"}
// //                 </p>

// //                 <button
// //                   className="secondary-button"
// //                   onClick={() => syncForm(selectedForm.form_id)}
// //                   disabled={
// //                     syncingForms.has(selectedForm.form_id) ||
// //                     !selectedForm.is_active
// //                   }
// //                 >
// //                   {syncingForms.has(selectedForm.form_id)
// //                     ? "Synchronizing..."
// //                     : "Sync applications"}
// //                 </button>

// //                 {syncingForms.has(selectedForm.form_id) && (
// //                   <div className="sync-progress">
// //                     <div className="sync-progress-heading">
// //                       <span>Synchronizing applications</span>
// //                       <span className="sync-spinner"></span>
// //                     </div>

// //                     <div className="sync-progress-bar">
// //                       <div className="sync-progress-indicator"></div>
// //                     </div>

// //                     <p>
// //                       {syncProgress[selectedForm.form_id]?.sync_stage ===
// //                       "FETCHING_RESPONSES"
// //                         ? "Fetching Google Form responses..."
// //                         : "Processing resumes..."}
// //                     </p>

// //                     <p className="sync-progress-count">
// //                       {syncProgress[selectedForm.form_id]?.sync_processed || 0} resumes processed
// //                       {" · "}
// //                       {syncProgress[selectedForm.form_id]?.sync_skipped || 0} skipped
// //                     </p>
// //                   </div>
// //                 )}

// //                 {syncMessages[selectedForm.form_id] && (
// //                   <div className="sync-feedback">
// //                     {syncMessages[selectedForm.form_id]}
// //                   </div>
// //                 )}
// //               </section>

// //               <section className="workspace-card ranking-card">
// //                 <div className="card-icon">✦</div>
// //                 <h2>Find matching candidates</h2>
// //                 <p>
// //                   Add a job description to rank candidates submitted
// //                   through this form.
// //                 </p>

// //                 <form onSubmit={rankCandidates}>
// //                   <div className="field">
// //                     <label htmlFor="job-title">Job title</label>
// //                     <input
// //                       id="job-title"
// //                       type="text"
// //                       value={jobTitle}
// //                       onChange={(e) => setJobTitle(e.target.value)}
// //                       placeholder="e.g. Backend Engineer"
// //                       required
// //                     />
// //                   </div>

// //                   <div className="field">
// //                     <label htmlFor="job-description">
// //                       Job description
// //                     </label>
// //                     <textarea
// //                       id="job-description"
// //                       value={jobDescription}
// //                       onChange={(e) => setJobDescription(e.target.value)}
// //                       placeholder="Describe the role, required skills, experience, and qualifications..."
// //                       rows={7}
// //                       required
// //                     />
// //                   </div>

// //                   <button
// //                     className="primary-button rank-button"
// //                     type="submit"
// //                     disabled={rankingLoading || !selectedForm.is_active}
// //                   >
// //                     {rankingLoading
// //                       ? "Finding candidates..."
// //                       : "Find Top 100 Candidates"}
// //                   </button>
// //                 </form>

// //                 {jobMessage && (
// //                   <div className="success-message">{jobMessage}</div>
// //                 )}
// //                 {rankingError && (
// //                   <div className="error">{rankingError}</div>
// //                 )}
// //               </section>
// //             </div>

// //             <section className="search-history-section">
// //               <div className="section-heading">
// //                 <div>
// //                   <p className="eyebrow">PREVIOUS SEARCHES</p>
// //                   <h2>Recent Searches</h2>
// //                   <p>Your latest job description searches for this form.</p>
// //                 </div>

// //                 <button
// //                   className="secondary-button"
// //                   onClick={fetchFullHistory}
// //                   disabled={historyLoading}
// //                 >
// //                   {historyLoading ? "Loading..." : "Show Full History →"}
// //                 </button>
// //               </div>

// //               {historyError && <div className="error">{historyError}</div>}

// //               {recentSearches.length === 0 ? (
// //                 <div className="empty-state">
// //                   No previous searches yet. Your completed JD searches will appear here.
// //                 </div>
// //               ) : (
// //                 <div className="recent-search-list">
// //                   {recentSearches.slice(0, 2).map((search) => (
// //                     <button
// //                       key={search.job_id}
// //                       className="recent-search-card"
// //                       onClick={() => openHistoricalSearch(search.job_id)}
// //                     >
// //                       <div>
// //                         <h3>{search.title}</h3>
// //                         <p>
// //                           {new Date(search.created_at).toLocaleString()}
// //                           {" · "}
// //                           {search.total_candidates} candidates
// //                         </p>
// //                       </div>
// //                       <span>View results →</span>
// //                     </button>
// //                   ))}
// //                 </div>
// //               )}
// //             </section>


// //             {candidates.length > 0 && (
// //               <section className="results-section">
// //                 <div className="section-heading">
// //                   <div>
// //                     <p className="eyebrow">RANKING RESULTS</p>
// //                     <h2>Matching candidates</h2>
// //                     <p>{jobMessage}</p>
// //                   </div>
// //                 </div>

// //                 <div className="candidate-table-wrap">
// //                   <table className="candidate-table">
// //                     <thead>
// //                       <tr>
// //                         <th>Rank</th>
// //                         <th>Candidate</th>
// //                         <th>Email</th>
// //                         <th>Phone</th>
// //                         <th>Relevance score</th>
// //                       </tr>
// //                     </thead>
// //                     <tbody>
// //                       {candidates.map((candidate, index) => (
// //                         <tr
// //                           key={candidate.candidate_id}
// //                           className="clickable-candidate"
// //                           onClick={() => openCandidateDetails(candidate.candidate_id)}
// //                           tabIndex={0}
// //                           onKeyDown={(event) => {
// //                             if (event.key === "Enter" || event.key === " ") {
// //                               event.preventDefault();
// //                               openCandidateDetails(candidate.candidate_id);
// //                             }
// //                           }}
// //                         >
// //                           <td>
// //                             <span className="rank-number">
// //                               #{index + 1}
// //                             </span>
// //                           </td>
// //                           <td>
// //                             {candidate.name || "Unnamed Candidate"}
// //                           </td>
// //                           <td>{candidate.email || "—"}</td>
// //                           <td>{candidate.phone || "—"}</td>
// //                           <td className="score-cell">
// //                             {Number(candidate.relevance_score).toFixed(4)}
// //                           </td>
// //                         </tr>
// //                       ))}
// //                     </tbody>
// //                   </table>
// //                 </div>

// //                 {candidateDetailLoading && (
// //                   <div className="candidate-detail-loading">
// //                     Loading original application response...
// //                   </div>
// //                 )}

// //                 {candidateDetailError && (
// //                   <div className="error">{candidateDetailError}</div>
// //                 )}

// //                 {selectedCandidate && (
// //                   <section className="candidate-details">
// //                     <div className="candidate-details-heading">
// //                       <div>
// //                         <p className="eyebrow">APPLICATION DETAILS</p>
// //                         <h2>
// //                           {selectedCandidate.candidate.name || "Unnamed Candidate"}
// //                         </h2>
// //                         <p>{selectedCandidate.form_title}</p>
// //                       </div>

// //                       <button
// //                         className="secondary-button"
// //                         onClick={() => setSelectedCandidate(null)}
// //                       >
// //                         Close details
// //                       </button>
// //                     </div>

// //                     <div className="candidate-info-grid">
// //                       <div className="detail-card">
// //                         <span>Email</span>
// //                         <strong>
// //                           {selectedCandidate.candidate.email || "Not provided"}
// //                         </strong>
// //                       </div>

// //                       <div className="detail-card">
// //                         <span>Phone</span>
// //                         <strong>
// //                           {selectedCandidate.candidate.phone || "Not provided"}
// //                         </strong>
// //                       </div>

// //                       <div className="detail-card">
// //                         <span>Submitted</span>
// //                         <strong>
// //                           {selectedCandidate.response.lastSubmittedTime
// //                             ? new Date(
// //                                 selectedCandidate.response.lastSubmittedTime
// //                               ).toLocaleString()
// //                             : "Unavailable"}
// //                         </strong>
// //                       </div>
// //                     </div>

// //                     <h3 className="details-section-title">
// //                       Original Google Form response
// //                     </h3>

// //                     <div className="answers-list">
// //                       {Object.entries(
// //                         selectedCandidate.response.answers || {}
// //                       ).map(([questionId, answer]) => {
// //                         const question =
// //                           selectedCandidate.question_titles[questionId] ||
// //                           `Question ${questionId}`;

// //                         const textAnswers =
// //                           answer.textAnswers?.answers || [];

// //                         const fileAnswers =
// //                           answer.fileUploadAnswers?.answers || [];

// //                         return (
// //                           <div className="answer-card" key={questionId}>
// //                             <h4>{question}</h4>

// //                             {textAnswers.map((item, index) => (
// //                               <p key={index}>{item.value}</p>
// //                             ))}

// //                             {fileAnswers.map((file, index) => (
// //                               <p key={index}>
// //                                 <a
// //                                   href={`https://drive.google.com/open?id=${encodeURIComponent(file.fileId)}`}
// //                                   target="_blank"
// //                                   rel="noopener noreferrer"
// //                                   onClick={(event) => event.stopPropagation()}
// //                                 >
// //                                   {file.fileName || "Open uploaded file"} ↗
// //                                 </a>
// //                               </p>
// //                             ))}

// //                             {textAnswers.length === 0 &&
// //                               fileAnswers.length === 0 && (
// //                                 <p>No answer provided.</p>
// //                               )}
// //                           </div>
// //                         );
// //                       })}
// //                     </div>

// //                     <h3 className="details-section-title">
// //                       Uploaded resumes
// //                     </h3>

// //                     {selectedCandidate.resumes.length > 0 ? (
// //                       <div className="answers-list">
// //                         {selectedCandidate.resumes.map((resume) => (
// //                           <div className="answer-card" key={resume.id}>
// //                             <p>
// //                               <strong>{resume.file_name}</strong>
// //                             </p>

// //                             {resume.google_drive_file_id && (
// //                               <a
// //                                 href={`https://drive.google.com/open?id=${encodeURIComponent(resume.google_drive_file_id)}`}
// //                                 target="_blank"
// //                                 rel="noopener noreferrer"
// //                               >
// //                                 Open in Google Drive ↗
// //                               </a>
// //                             )}
// //                           </div>
// //                         ))}
// //                       </div>
// //                     ) : (
// //                       <p>No uploaded resumes found.</p>
// //                     )}
// //                   </section>
// //                 )}

// //               </section>
// //             )}
// //           </section>
// //         )}
// //       </main>
// //     </div>
// //   );
// // }

// // export default function App() {
// //   const [authenticated, setAuthenticated] = useState<boolean | null>(null);

// //   const checkAuthentication = async () => {
// //     try {
// //       await api.get("/auth/me/");
// //       setAuthenticated(true);
// //     } catch {
// //       setAuthenticated(false);
// //     }
// //   };

// //   useEffect(() => {
// //     const params = new URLSearchParams(window.location.search);
// //     const authResult = params.get("auth");

// //     if (authResult) {
// //       window.history.replaceState({}, "", window.location.pathname);
// //     }

// //     checkAuthentication();
// //   }, []);

// //   if (authenticated === null) {
// //     return (
// //       <p style={{ textAlign: "center", marginTop: "80px" }}>
// //         Checking session...
// //       </p>
// //     );
// //   }

// //   if (!authenticated) {
// //     return <AuthPage onAuthenticated={() => setAuthenticated(true)} />;
// //   }

// //   return <Dashboard />;
// // }









                
// import { useEffect, useState } from "react";
// import api from "./api";
// import AuthPage from "./AuthPage";
// import "./App.css";
// import jdLogo from "./assets/jd_logo.png";

// interface GoogleForm {
//   form_id: string;
//   title: string;
//   is_active: boolean;
//   sync_status: string;
//   last_synced_at: string | null;
//   created_at: string;
// }

// interface SyncProgress {
//   sync_status: string;
//   sync_stage: string;
//   sync_total: number;
//   sync_processed: number;
//   sync_skipped: number;
//   sync_error: string | null;
// }

// interface JobSearch {
//   job_id: number;
//   title: string;
//   created_at: string;
//   total_candidates: number;
// }

// interface Candidate {
//   candidate_id: number;
//   name: string | null;
//   email: string | null;
//   phone: string | null;
//   relevance_score: number;
// }

// interface CandidateAnswer {
//   questionId?: string;
//   textAnswers?: {
//     answers?: { value: string }[];
//   };
//   fileUploadAnswers?: {
//     answers?: {
//       fileId: string;
//       fileName?: string;
//       mimeType?: string;
//     }[];
//   };
// }

// interface CandidateDetails {
//   candidate: Candidate;
//   form_title: string;
//   response: {
//     responseId?: string;
//     createTime?: string;
//     lastSubmittedTime?: string;
//     respondentEmail?: string;
//     answers?: Record<string, CandidateAnswer>;
//   };
//   question_titles: Record<string, string>;
//   resumes: {
//     id: number;
//     file_name: string;
//     google_drive_file_id: string | null;
//   }[];
// }

// declare global {
//   interface Window {
//     gapi: any;
//     google: any;
//   }
// }

// function Dashboard() {
//   const [forms, setForms] = useState<GoogleForm[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [pickerLoading, setPickerLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [message, setMessage] = useState("");

//   const [historyExpanded, setHistoryExpanded] = useState(false);
//   const [selectedFormId, setSelectedFormId] = useState("");

//   const [syncingForms, setSyncingForms] = useState<Set<string>>(
//     new Set()
//   );

//   const [syncMessages, setSyncMessages] = useState<
//     Record<string, string>
//   >({});

//   const [syncProgress, setSyncProgress] = useState<
//     Record<string, SyncProgress>
//   >({});

//   const [jobTitle, setJobTitle] = useState("");
//   const [jobDescription, setJobDescription] = useState("");
//   const [rankingLoading, setRankingLoading] = useState(false);
//   const [rankingError, setRankingError] = useState("");
//   const [candidates, setCandidates] = useState<Candidate[]>([]);
//   const [resultsVisible, setResultsVisible] = useState(false);

//   const [selectedCandidate, setSelectedCandidate] =
//     useState<CandidateDetails | null>(null);

//   const [candidateDetailLoading, setCandidateDetailLoading] =
//     useState(false);

//   const [candidateDetailError, setCandidateDetailError] =
//     useState("");

//   const [jobMessage, setJobMessage] = useState("");

//   const selectedForm = forms.find(
//     (form) => form.form_id === selectedFormId
//   );

//   // Search history state
//   const [recentSearches, setRecentSearches] = useState<JobSearch[]>([]);
//   const [fullHistory, setFullHistory] = useState<JobSearch[]>([]);
//   const [historyLoading, setHistoryLoading] = useState(false);
//   const [historyError, setHistoryError] = useState("");
//   const [showFullHistory, setShowFullHistory] = useState(false);

//   // Historical search state
//   const [viewingHistoricalSearch, setViewingHistoricalSearch] =
//     useState(false);

//   const [historicalJobTitle, setHistoricalJobTitle] = useState("");
//   const [historicalJobDescription, setHistoricalJobDescription] =
//     useState("");

//   const sortedForms = [...forms].sort((a, b) => {
//     return (
//       new Date(b.created_at).getTime() -
//       new Date(a.created_at).getTime()
//     );
//   });

//   const recentForms = sortedForms.slice(0, 2);
//   const historyForms = sortedForms.slice(2);

//   // Fetch connected Google Forms
//   const fetchForms = async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await api.get("/integrations/google/forms/");
//       setForms(response.data.forms || []);
//     } catch (err) {
//       console.error("Failed to fetch Google Forms:", err);
//       setError("Unable to load Google Forms. Please check your connection.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchForms();
//   }, []);

//   // Google Picker
//   const openGooglePicker = async () => {
//     try {
//       setPickerLoading(true);
//       setError("");
//       setMessage("");

//       const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;
//       const projectNumber = import.meta.env.VITE_GOOGLE_PROJECT_NUMBER;

//       if (!apiKey || !projectNumber) {
//         throw new Error("Google Picker configuration is missing.");
//       }

//       const tokenResponse = await api.get(
//         "/integrations/google/picker/token/"
//       );

//       const accessToken = tokenResponse.data.access_token;

//       if (!window.gapi) {
//         await new Promise<void>((resolve, reject) => {
//           const script = document.createElement("script");

//           script.src = "https://apis.google.com/js/api.js";
//           script.async = true;
//           script.defer = true;

//           script.onload = () => resolve();

//           script.onerror = () =>
//             reject(new Error("Unable to load Google API."));

//           document.body.appendChild(script);
//         });
//       }

//       await new Promise<void>((resolve) => {
//         window.gapi.load("picker", {
//           callback: resolve,
//         });
//       });

//       const view = new window.google.picker.DocsView(
//         window.google.picker.ViewId.DOCS
//       );

//       view.setIncludeFolders(false);
//       view.setMimeTypes("application/vnd.google-apps.form");

//       const picker = new window.google.picker.PickerBuilder()
//         .setAppId(projectNumber)
//         .setDeveloperKey(apiKey)
//         .setOAuthToken(accessToken)
//         .setOrigin(window.location.origin)
//         .addView(view)
//         .setTitle("Select a Google Form")
//         .setCallback(async (data: any) => {
//           if (data.action !== window.google.picker.Action.PICKED) {
//             return;
//           }

//           const selectedGoogleForm = data.docs?.[0];

//           if (!selectedGoogleForm?.id) {
//             setError("Could not identify the selected Google Form.");
//             return;
//           }

//           try {
//             setPickerLoading(true);

//             const googleFormUrl =
//               `https://docs.google.com/forms/d/${selectedGoogleForm.id}/edit`;

//             await api.post("/integrations/google/forms/register/", {
//               google_form_url: googleFormUrl,
//             });

//             setMessage(
//               `"${selectedGoogleForm.name}" was registered successfully.`
//             );

//             await fetchForms();
//           } catch (err: any) {
//             console.error("Form registration failed:", err);

//             setError(
//               err.response?.data?.error ||
//                 "Unable to register the selected Google Form."
//             );
//           } finally {
//             setPickerLoading(false);
//           }
//         })
//         .build();

//       picker.setVisible(true);
//     } catch (err: any) {
//       console.error("Google Picker failed:", err);

//       setError(
//         err.response?.data?.error ||
//           err.message ||
//           "Unable to open Google Picker."
//       );

//       setPickerLoading(false);
//     }
//   };

//   // Fetch the latest two JD searches for a form
//   async function fetchRecentSearches(formId: string) {
//     try {
//       setHistoryError("");

//       const response = await api.get(
//         `/forms/${formId}/jobs/recent/`
//       );

//       setRecentSearches(response.data.searches || []);
//     } catch (err) {
//       console.error("Unable to load recent searches:", err);
//       setHistoryError("Unable to load recent searches.");
//     }
//   }

//   // Open a form workspace
//   const openWorkspace = (formId: string) => {
//     setSelectedFormId(formId);

//     setJobTitle("");
//     setJobDescription("");

//     setCandidates([]);
//     setResultsVisible(false);

//     setJobMessage("");
//     setRankingError("");
//     setHistoryError("");

//     setRecentSearches([]);
//     setFullHistory([]);

//     setShowFullHistory(false);
//     setViewingHistoricalSearch(false);

//     setSelectedCandidate(null);

//     fetchRecentSearches(formId);
//   };

//   // Close workspace
//   const closeWorkspace = () => {
//     setSelectedFormId("");

//     setCandidates([]);
//     setResultsVisible(false);

//     setJobMessage("");
//     setRankingError("");
//     setError("");

//     setRecentSearches([]);
//     setFullHistory([]);

//     setShowFullHistory(false);
//     setViewingHistoricalSearch(false);

//     setSelectedCandidate(null);
//   };

//   // Synchronize Google Form responses
//   const syncForm = async (formId: string) => {
//     let progressInterval: number | undefined;

//     const fetchProgress = async () => {
//       try {
//         const response = await api.get(
//           `/integrations/google/forms/${formId}/progress/`
//         );

//         setSyncProgress((prev) => ({
//           ...prev,
//           [formId]: response.data,
//         }));
//       } catch (err) {
//         console.error("Unable to fetch sync progress:", err);
//       }
//     };

//     try {
//       setSyncingForms((prev) => new Set(prev).add(formId));

//       setSyncMessages((prev) => ({
//         ...prev,
//         [formId]: "",
//       }));

//       setSyncProgress((prev) => ({
//         ...prev,
//         [formId]: {
//           sync_status: "SYNCING",
//           sync_stage: "FETCHING_RESPONSES",
//           sync_total: 0,
//           sync_processed: 0,
//           sync_skipped: 0,
//           sync_error: null,
//         },
//       }));

//       await fetchProgress();

//       progressInterval = window.setInterval(fetchProgress, 1500);

//       const response = await api.post(
//         `/integrations/google/forms/${formId}/sync/`
//       );

//       const stats = response.data.stats;

//       setSyncMessages((prev) => ({
//         ...prev,
//         [formId]:
//           `Sync completed! ${stats.responses_seen} responses checked, ` +
//           `${stats.candidates_created} new candidates created, ` +
//           `${stats.resumes_processed} resumes processed, ` +
//           `${stats.resumes_skipped} skipped.`,
//       }));

//       await fetchProgress();
//       await fetchForms();
//     } catch (err: any) {
//       console.error("Form synchronization failed:", err);

//       setSyncMessages((prev) => ({
//         ...prev,
//         [formId]:
//           err.response?.data?.error ||
//           err.response?.data?.detail ||
//           "Synchronization failed. Please try again.",
//       }));

//       await fetchProgress();
//     } finally {
//       if (progressInterval !== undefined) {
//         window.clearInterval(progressInterval);
//       }

//       setSyncingForms((prev) => {
//         const updated = new Set(prev);
//         updated.delete(formId);
//         return updated;
//       });
//     }
//   };

//   // Rank candidates using a new job description
//   const rankCandidates = async (event: React.FormEvent) => {
//     event.preventDefault();

//     if (!selectedForm) return;

//     try {
//       setRankingLoading(true);
//       setRankingError("");
//       setJobMessage("");

//       setCandidates([]);
//       setResultsVisible(false);

//       setViewingHistoricalSearch(false);
//       setHistoricalJobTitle("");
//       setHistoricalJobDescription("");

//       setSelectedCandidate(null);

//       const response = await api.post("/jobs/", {
//         title: jobTitle,
//         job_description: jobDescription,
//         form_id: selectedForm.form_id,
//       });

//       setCandidates(response.data.candidates || []);
//       setResultsVisible(true);

//       setJobMessage(
//         `Found ${response.data.total_candidates} relevant candidates.`
//       );

//       await fetchRecentSearches(selectedForm.form_id);
//     } catch (err: any) {
//       console.error("Candidate ranking failed:", err);

//       setRankingError(
//         err.response?.data?.error ||
//           err.response?.data?.detail ||
//           "Unable to rank candidates. Please try again."
//       );
//     } finally {
//       setRankingLoading(false);
//     }
//   };

//   // Fetch all JD searches for the selected form
//   const fetchFullHistory = async () => {
//     if (!selectedForm) return;

//     try {
//       setHistoryLoading(true);
//       setHistoryError("");

//       const response = await api.get(
//         `/forms/${selectedForm.form_id}/jobs/history/`
//       );

//       setFullHistory(response.data.searches || []);
//       setShowFullHistory(true);
//     } catch (err) {
//       console.error("Unable to load search history:", err);
//       setHistoryError("Unable to load full search history.");
//     } finally {
//       setHistoryLoading(false);
//     }
//   };

//   // Open the saved results of an earlier JD search
//   const openHistoricalSearch = async (jobId: number) => {
//     try {
//       setHistoryLoading(true);
//       setHistoryError("");

//       setSelectedCandidate(null);
//       setCandidateDetailError("");

//       setCandidates([]);
//       setResultsVisible(false);

//       const response = await api.get(`/jobs/${jobId}/results/`);

//       setCandidates(response.data.candidates || []);
//       setResultsVisible(true);

//       setHistoricalJobTitle(response.data.title);
//       setHistoricalJobDescription(response.data.job_description);

//       setJobTitle(response.data.title);
//       setJobDescription(response.data.job_description);

//       setViewingHistoricalSearch(true);
//       setShowFullHistory(false);

//       setJobMessage(
//         `Showing ${response.data.total_candidates} candidates from the original search.`
//       );
//     } catch (err: any) {
//       console.error("Unable to load historical results:", err);

//       setHistoryError(
//         err.response?.data?.error ||
//           "Unable to load historical search results."
//       );
//     } finally {
//       setHistoryLoading(false);
//     }
//   };

//   // Fetch candidate details
//   const openCandidateDetails = async (candidateId: number) => {
//     if (!selectedForm) return;

//     try {
//       setCandidateDetailLoading(true);
//       setCandidateDetailError("");
//       setSelectedCandidate(null);

//       const response = await api.get(
//         `/forms/${selectedForm.form_id}/candidates/${candidateId}/`
//       );

//       setSelectedCandidate(response.data);
//     } catch (err: any) {
//       console.error("Unable to load candidate details:", err);

//       setCandidateDetailError(
//         err.response?.data?.error ||
//           "Unable to load candidate details."
//       );
//     } finally {
//       setCandidateDetailLoading(false);
//     }
//   };

//   // Logout
//   const handleLogout = async () => {
//     try {
//       await api.post("/auth/logout/");
//       window.location.reload();
//     } catch (err) {
//       console.error("Logout failed:", err);
//     }
//   };

//   // Form card
//   const renderFormCard = (form: GoogleForm) => (
//     <button
//       type="button"
//       className="form-card"
//       key={form.form_id}
//       onClick={() => openWorkspace(form.form_id)}
//     >
//       <div className="form-card-top">
//         <div className="form-icon">G</div>

//         <span
//           className={`status-pill ${
//             form.is_active ? "status-active" : "status-inactive"
//           }`}
//         >
//           {form.sync_status || "Registered"}
//         </span>
//       </div>

//       <h3>{form.title}</h3>

//       <p>
//         {form.last_synced_at
//           ? `Last synced ${new Date(form.last_synced_at).toLocaleString()}`
//           : "Not synced yet"}
//       </p>

//       <span className="open-form-link">Open workspace →</span>
//     </button>
//   );

//   return (
//     <div className="app">
//       <header className="header">
//         <div className="header-inner">
//           <div className="brand">
//             <img className="brand-logo" src={jdLogo} alt="" />
//             <span>Resume Filter</span>
//           </div>

//           <button className="logout-button" onClick={handleLogout}>
//             Logout
//           </button>
//         </div>
//       </header>

//       <main className="main">
//         {!selectedForm ? (
//           <>
//             <section className="dashboard-intro">
//               <div>
//                 <p className="eyebrow">WORKSPACE</p>
//                 <h1>Your applications</h1>
//                 <p>
//                   Manage your Google Forms and find the right candidates
//                   for your roles.
//                 </p>
//               </div>

//               <button
//                 className="primary-button"
//                 onClick={openGooglePicker}
//                 disabled={pickerLoading}
//               >
//                 {pickerLoading
//                   ? "Opening Google Picker..."
//                   : "+ Connect a form"}
//               </button>
//             </section>

//             {message && <div className="success-message">{message}</div>}
//             {error && <div className="error">{error}</div>}

//             <section className="forms-section">
//               <div className="section-heading">
//                 <div>
//                   <h2>Your forms</h2>
//                   <p>Open a form to sync applications or rank candidates.</p>
//                 </div>

//                 <button
//                   className="secondary-button"
//                   onClick={fetchForms}
//                   disabled={loading}
//                 >
//                   {loading ? "Refreshing..." : "Refresh"}
//                 </button>
//               </div>

//               {loading ? (
//                 <div className="empty-state">Loading your forms...</div>
//               ) : forms.length === 0 ? (
//                 <div className="empty-state">
//                   <div className="empty-icon">+</div>

//                   <h3>No forms connected yet</h3>

//                   <p>
//                     Connect a Google Form to start syncing applications
//                     and finding matching candidates.
//                   </p>

//                   <button
//                     className="primary-button"
//                     onClick={openGooglePicker}
//                     disabled={pickerLoading}
//                   >
//                     Connect your first form
//                   </button>
//                 </div>
//               ) : (
//                 <>
//                   <div className="forms-list">
//                     {recentForms.map(renderFormCard)}
//                   </div>

//                   {historyForms.length > 0 && (
//                     <section className="history-section">
//                       <button
//                         className="history-toggle"
//                         onClick={() =>
//                           setHistoryExpanded(!historyExpanded)
//                         }
//                         aria-expanded={historyExpanded}
//                       >
//                         <span>
//                           <strong>History</strong>

//                           <small>
//                             {historyForms.length} older{" "}
//                             {historyForms.length === 1 ? "form" : "forms"}
//                           </small>
//                         </span>

//                         <span className="history-action">
//                           {historyExpanded
//                             ? "Show less ↑"
//                             : "Show more ↓"}
//                         </span>
//                       </button>

//                       {historyExpanded && (
//                         <div className="forms-list history-list">
//                           {historyForms.map(renderFormCard)}
//                         </div>
//                       )}
//                     </section>
//                   )}
//                 </>
//               )}
//             </section>
//           </>
//         ) : (
//           <section className="workspace">
//             <button
//               className="back-button"
//               onClick={closeWorkspace}
//             >
//               ← Back to forms
//             </button>

//             <div className="workspace-heading">
//               <div>
//                 <p className="eyebrow">FORM WORKSPACE</p>
//                 <h1>{selectedForm.title}</h1>

//                 <p>
//                   Manage applications collected through this Google Form.
//                 </p>
//               </div>

//               <span
//                 className={`status-pill ${
//                   selectedForm.is_active
//                     ? "status-active"
//                     : "status-inactive"
//                 }`}
//               >
//                 {selectedForm.sync_status || "Registered"}
//               </span>
//             </div>

//             {/* Full search history view */}
//             {showFullHistory ? (
//               <section className="full-history-view">
//                 <div className="section-heading">
//                   <div>
//                     <p className="eyebrow">SEARCH ARCHIVE</p>
//                     <h2>All job description searches</h2>

//                     <p>
//                       Open a previous search to view its saved ranking results.
//                     </p>
//                   </div>

//                   <button
//                     className="secondary-button"
//                     onClick={() => setShowFullHistory(false)}
//                   >
//                     ← Back to workspace
//                   </button>
//                 </div>

//                 {historyError && (
//                   <div className="error">{historyError}</div>
//                 )}

//                 {historyLoading ? (
//                   <div className="empty-state">
//                     Loading search history...
//                   </div>
//                 ) : fullHistory.length === 0 ? (
//                   <div className="empty-state">
//                     No previous searches found for this form.
//                   </div>
//                 ) : (
//                   <div className="full-history-list">
//                     {fullHistory.map((search) => (
//                       <button
//                         key={search.job_id}
//                         className="full-history-item"
//                         onClick={() =>
//                           openHistoricalSearch(search.job_id)
//                         }
//                       >
//                         <div>
//                           <h3>{search.title}</h3>

//                           <p>
//                             {new Date(search.created_at).toLocaleString()}
//                             {" · "}
//                             {search.total_candidates} candidates
//                           </p>
//                         </div>

//                         <span>View results →</span>
//                       </button>
//                     ))}
//                   </div>
//                 )}
//               </section>
//             ) : (
//               <>
//                 <div className="workspace-grid">
//                   {/* Synchronization card */}
//                   <section className="workspace-card sync-card">
//                     <div className="card-icon">↻</div>

//                     <h2>Synchronize applications</h2>

//                     <p>
//                       Fetch the latest responses and process newly submitted
//                       resumes from this form.
//                     </p>

//                     <p className="last-synced">
//                       Last synced:{" "}
//                       {selectedForm.last_synced_at
//                         ? new Date(
//                             selectedForm.last_synced_at
//                           ).toLocaleString()
//                         : "Never"}
//                     </p>

//                     <button
//                       className="secondary-button"
//                       onClick={() => syncForm(selectedForm.form_id)}
//                       disabled={
//                         syncingForms.has(selectedForm.form_id) ||
//                         !selectedForm.is_active
//                       }
//                     >
//                       {syncingForms.has(selectedForm.form_id)
//                         ? "Synchronizing..."
//                         : "Sync applications"}
//                     </button>

//                     {syncingForms.has(selectedForm.form_id) && (
//                       <div className="sync-progress">
//                         <div className="sync-progress-heading">
//                           <span>Synchronizing applications</span>
//                           <span className="sync-spinner"></span>
//                         </div>

//                         <div className="sync-progress-bar">
//                           <div className="sync-progress-indicator"></div>
//                         </div>

//                         <p>
//                           {syncProgress[selectedForm.form_id]?.sync_stage ===
//                           "FETCHING_RESPONSES"
//                             ? "Fetching Google Form responses..."
//                             : "Processing resumes..."}
//                         </p>

//                         <p className="sync-progress-count">
//                           {syncProgress[selectedForm.form_id]?.sync_processed || 0}{" "}
//                           resumes processed
//                           {" · "}
//                           {syncProgress[selectedForm.form_id]?.sync_skipped || 0}{" "}
//                           skipped
//                         </p>
//                       </div>
//                     )}

//                     {syncMessages[selectedForm.form_id] && (
//                       <div className="sync-feedback">
//                         {syncMessages[selectedForm.form_id]}
//                       </div>
//                     )}
//                   </section>

//                   {/* Ranking card / saved search card */}
//                   <section className="workspace-card ranking-card">
//                     {viewingHistoricalSearch ? (
//                       <>
//                         <div className="card-icon">◷</div>

//                         <p className="eyebrow">SAVED SEARCH</p>

//                         <h2>{historicalJobTitle}</h2>

//                         <p>
//                           These are the original results saved when this
//                           search was run. The ranking will not be recalculated.
//                         </p>

//                         <div className="historical-job-description">
//                           <strong>Original job description</strong>
//                           <p>{historicalJobDescription}</p>
//                         </div>

//                         <button
//                           className="secondary-button"
//                           onClick={() => {
//                             setCandidates([]);
//                             setResultsVisible(false);
//                             setViewingHistoricalSearch(false);
//                             setHistoricalJobTitle("");
//                             setHistoricalJobDescription("");
//                             setJobTitle("");
//                             setJobDescription("");
//                             setSelectedCandidate(null);
//                             setJobMessage("");
//                             setCandidateDetailError("");
//                           }}
//                         >
//                           Close saved results
//                         </button>
//                       </>
//                     ) : (
//                       <>
//                         <div className="card-icon">✦</div>

//                         <h2>Find matching candidates</h2>

//                         <p>
//                           Add a job description to rank candidates submitted
//                           through this form.
//                         </p>

//                         <form onSubmit={rankCandidates}>
//                           <div className="field">
//                             <label htmlFor="job-title">Job title</label>

//                             <input
//                               id="job-title"
//                               type="text"
//                               value={jobTitle}
//                               onChange={(e) =>
//                                 setJobTitle(e.target.value)
//                               }
//                               placeholder="e.g. Backend Engineer"
//                               required
//                             />
//                           </div>

//                           <div className="field">
//                             <label htmlFor="job-description">
//                               Job description
//                             </label>

//                             <textarea
//                               id="job-description"
//                               value={jobDescription}
//                               onChange={(e) =>
//                                 setJobDescription(e.target.value)
//                               }
//                               placeholder="Describe the role, required skills, experience, and qualifications..."
//                               rows={7}
//                               required
//                             />
//                           </div>

//                           <button
//                             className="primary-button rank-button"
//                             type="submit"
//                             disabled={
//                               rankingLoading || !selectedForm.is_active
//                             }
//                           >
//                             {rankingLoading
//                               ? "Finding candidates..."
//                               : "Find Top 100 Candidates"}
//                           </button>
//                         </form>

//                         {jobMessage && (
//                           <div className="success-message">
//                             {jobMessage}
//                           </div>
//                         )}

//                         {rankingError && (
//                           <div className="error">{rankingError}</div>
//                         )}
//                       </>
//                     )}
//                   </section>
//                 </div>

//                 {/* Recent JD searches */}
//                 {!viewingHistoricalSearch && (
//                   <section className="search-history-section">
//                     <div className="section-heading">
//                       <div>
//                         <p className="eyebrow">PREVIOUS SEARCHES</p>
//                         <h2>Recent Searches</h2>

//                         <p>
//                           Your latest job description searches for this form.
//                         </p>
//                       </div>

//                       <button
//                         className="secondary-button"
//                         onClick={fetchFullHistory}
//                         disabled={historyLoading}
//                       >
//                         {historyLoading
//                           ? "Loading..."
//                           : "Show Full History →"}
//                       </button>
//                     </div>

//                     {historyError && (
//                       <div className="error">{historyError}</div>
//                     )}

//                     {recentSearches.length === 0 ? (
//                       <div className="empty-state">
//                         No previous searches yet. Your completed JD searches
//                         will appear here.
//                       </div>
//                     ) : (
//                       <div className="recent-search-list">
//                         {recentSearches.slice(0, 2).map((search) => (
//                           <button
//                             key={search.job_id}
//                             className="recent-search-card"
//                             onClick={() =>
//                               openHistoricalSearch(search.job_id)
//                             }
//                           >
//                             <div>
//                               <h3>{search.title}</h3>

//                               <p>
//                                 {new Date(
//                                   search.created_at
//                                 ).toLocaleString()}
//                                 {" · "}
//                                 {search.total_candidates} candidates
//                               </p>
//                             </div>

//                             <span>View results →</span>
//                           </button>
//                         ))}
//                       </div>
//                     )}
//                   </section>
//                 )}
//               </>
//             )}

//             {/* Candidate results */}
//             {resultsVisible && (
//               <section className="results-section">
//                 {viewingHistoricalSearch && (
//                   <div className="historical-search-banner">
//                     <div>
//                       <p className="eyebrow">HISTORICAL RESULTS</p>

//                       <h3>{historicalJobTitle}</h3>

//                       <p>Original ranking saved from this search.</p>
//                     </div>

//                     <button
//                       className="secondary-button"
//                       onClick={() => {
//                         setCandidates([]);
//                         setResultsVisible(false);
//                         setViewingHistoricalSearch(false);
//                         setHistoricalJobTitle("");
//                         setHistoricalJobDescription("");
//                         setJobTitle("");
//                         setJobDescription("");
//                         setSelectedCandidate(null);
//                         setJobMessage("");
//                         setCandidateDetailError("");
//                       }}
//                     >
//                       Close results
//                     </button>
//                   </div>
//                 )}

//                 <div className="section-heading">
//                   <div>
//                     <p className="eyebrow">
//                       {viewingHistoricalSearch
//                         ? "SAVED RANKING"
//                         : "RANKING RESULTS"}
//                     </p>

//                     <h2>
//                       {viewingHistoricalSearch
//                         ? "Previously matched candidates"
//                         : "Matching candidates"}
//                     </h2>

//                     <p>{jobMessage}</p>
//                   </div>
//                 </div>

//                 <div className="candidate-table-wrap">
//                   <table className="candidate-table">
//                     <thead>
//                       <tr>
//                         <th>Rank</th>
//                         <th>Candidate</th>
//                         <th>Email</th>
//                         <th>Phone</th>
//                         <th>Relevance score</th>
//                       </tr>
//                     </thead>

//                     <tbody>
//                       {candidates.map((candidate, index) => (
//                         <tr
//                           key={candidate.candidate_id}
//                           className="clickable-candidate"
//                           onClick={() =>
//                             openCandidateDetails(candidate.candidate_id)
//                           }
//                           tabIndex={0}
//                           onKeyDown={(event) => {
//                             if (
//                               event.key === "Enter" ||
//                               event.key === " "
//                             ) {
//                               event.preventDefault();

//                               openCandidateDetails(
//                                 candidate.candidate_id
//                               );
//                             }
//                           }}
//                         >
//                           <td>
//                             <span className="rank-number">
//                               #{index + 1}
//                             </span>
//                           </td>

//                           <td>
//                             {candidate.name || "Unnamed Candidate"}
//                           </td>

//                           <td>{candidate.email || "—"}</td>
//                           <td>{candidate.phone || "—"}</td>

//                           <td className="score-cell">
//                             {Number(
//                               candidate.relevance_score
//                             ).toFixed(4)}
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>

//                 {candidateDetailLoading && (
//                   <div className="candidate-detail-loading">
//                     Loading original application response...
//                   </div>
//                 )}

//                 {candidateDetailError && (
//                   <div className="error">{candidateDetailError}</div>
//                 )}

//                 {/* Candidate details */}
//                 {selectedCandidate && (
//                   <section className="candidate-details">
//                     <div className="candidate-details-heading">
//                       <div>
//                         <p className="eyebrow">APPLICATION DETAILS</p>

//                         <h2>
//                           {selectedCandidate.candidate.name ||
//                             "Unnamed Candidate"}
//                         </h2>

//                         <p>{selectedCandidate.form_title}</p>
//                       </div>

//                       <button
//                         className="secondary-button"
//                         onClick={() => setSelectedCandidate(null)}
//                       >
//                         Close details
//                       </button>
//                     </div>

//                     <div className="candidate-info-grid">
//                       <div className="detail-card">
//                         <span>Email</span>

//                         <strong>
//                           {selectedCandidate.candidate.email ||
//                             "Not provided"}
//                         </strong>
//                       </div>

//                       <div className="detail-card">
//                         <span>Phone</span>

//                         <strong>
//                           {selectedCandidate.candidate.phone ||
//                             "Not provided"}
//                         </strong>
//                       </div>

//                       <div className="detail-card">
//                         <span>Submitted</span>

//                         <strong>
//                           {selectedCandidate.response.lastSubmittedTime
//                             ? new Date(
//                                 selectedCandidate.response.lastSubmittedTime
//                               ).toLocaleString()
//                             : "Unavailable"}
//                         </strong>
//                       </div>
//                     </div>

//                     <h3 className="details-section-title">
//                       Original Google Form response
//                     </h3>

//                     <div className="answers-list">
//                       {Object.entries(
//                         selectedCandidate.response.answers || {}
//                       ).map(([questionId, answer]) => {
//                         const question =
//                           selectedCandidate.question_titles[questionId] ||
//                           `Question ${questionId}`;

//                         const textAnswers =
//                           answer.textAnswers?.answers || [];

//                         const fileAnswers =
//                           answer.fileUploadAnswers?.answers || [];

//                         return (
//                           <div
//                             className="answer-card"
//                             key={questionId}
//                           >
//                             <h4>{question}</h4>

//                             {textAnswers.map((item, index) => (
//                               <p key={index}>{item.value}</p>
//                             ))}

//                             {fileAnswers.map((file, index) => (
//                               <p key={index}>
//                                 <a
//                                   href={`https://drive.google.com/open?id=${encodeURIComponent(
//                                     file.fileId
//                                   )}`}
//                                   target="_blank"
//                                   rel="noopener noreferrer"
//                                   onClick={(event) =>
//                                     event.stopPropagation()
//                                   }
//                                 >
//                                   {file.fileName ||
//                                     "Open uploaded file"}{" "}
//                                   ↗
//                                 </a>
//                               </p>
//                             ))}

//                             {textAnswers.length === 0 &&
//                               fileAnswers.length === 0 && (
//                                 <p>No answer provided.</p>
//                               )}
//                           </div>
//                         );
//                       })}
//                     </div>

//                     <h3 className="details-section-title">
//                       Uploaded resumes
//                     </h3>

//                     {selectedCandidate.resumes.length > 0 ? (
//                       <div className="answers-list">
//                         {selectedCandidate.resumes.map((resume) => (
//                           <div
//                             className="answer-card"
//                             key={resume.id}
//                           >
//                             <p>
//                               <strong>{resume.file_name}</strong>
//                             </p>

//                             {resume.google_drive_file_id && (
//                               <a
//                                 href={`https://drive.google.com/open?id=${encodeURIComponent(
//                                   resume.google_drive_file_id
//                                 )}`}
//                                 target="_blank"
//                                 rel="noopener noreferrer"
//                               >
//                                 Open in Google Drive ↗
//                               </a>
//                             )}
//                           </div>
//                         ))}
//                       </div>
//                     ) : (
//                       <p>No uploaded resumes found.</p>
//                     )}
//                   </section>
//                 )}
//               </section>
//             )}
//           </section>
//         )}
//       </main>
//     </div>
//   );
// }

// export default function App() {
//   const [authenticated, setAuthenticated] = useState<boolean | null>(
//     null
//   );

//   const checkAuthentication = async () => {
//     try {
//       await api.get("/auth/me/");
//       setAuthenticated(true);
//     } catch {
//       setAuthenticated(false);
//     }
//   };

//   useEffect(() => {
//     const params = new URLSearchParams(window.location.search);
//     const authResult = params.get("auth");

//     if (authResult) {
//       window.history.replaceState({}, "", window.location.pathname);
//     }

//     checkAuthentication();
//   }, []);

//   if (authenticated === null) {
//     return (
//       <p style={{ textAlign: "center", marginTop: "80px" }}>
//         Checking session...
//       </p>
//     );
//   }

//   if (!authenticated) {
//     return <AuthPage onAuthenticated={() => setAuthenticated(true)} />;
//   }

//   return <Dashboard />;
// }











import { useEffect, useState, useRef } from "react";
import api from "./api";
import AuthPage from "./AuthPage";
import "./App.css";
import jdLogo from "./assets/jd_logo.png";

interface GoogleForm {
  form_id: string;
  title: string;
  is_active: boolean;
  sync_status: string;
  last_synced_at: string | null;
  created_at: string;
}
interface CurrentUser {
  username: string;
  email: string;
}
interface GoogleAccount {
  connected: boolean;
  email: string | null;
}

interface SyncProgress {
  sync_status: string;
  sync_stage: string;
  sync_total: number;
  sync_processed: number;
  sync_skipped: number;
  sync_error: string | null;
}

interface JobSearch {
  job_id: number;
  title: string;
  created_at: string;
  total_candidates: number;
}

interface Candidate {
  candidate_id: number;
  name: string | null;
  email: string | null;
  phone: string | null;
  relevance_score: number;
}

interface CandidateAnswer {
  questionId?: string;
  textAnswers?: {
    answers?: { value: string }[];
  };
  fileUploadAnswers?: {
    answers?: {
      fileId: string;
      fileName?: string;
      mimeType?: string;
    }[];
  };
}

interface CandidateDetails {
  candidate: Candidate;
  form_title: string;
  response: {
    responseId?: string;
    createTime?: string;
    lastSubmittedTime?: string;
    respondentEmail?: string;
    answers?: Record<string, CandidateAnswer>;
  };
  question_titles: Record<string, string>;
  resumes: {
    id: number;
    file_name: string;
    google_drive_file_id: string | null;
  }[];
}

declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

function Dashboard({ currentUser }: { currentUser: CurrentUser | null }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profileOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [profileOpen]);
  const [forms, setForms] = useState<GoogleForm[]>([]);
  const [googleAccount, setGoogleAccount] = useState<GoogleAccount>({
    connected: false,
    email: null,
  });
  const [loading, setLoading] = useState(true);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [selectedFormId, setSelectedFormId] = useState("");

  const [syncingForms, setSyncingForms] = useState<Set<string>>(
    new Set()
  );

  const [syncMessages, setSyncMessages] = useState<
    Record<string, string>
  >({});

  const [syncProgress, setSyncProgress] = useState<
    Record<string, SyncProgress>
  >({});

  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [rankingLoading, setRankingLoading] = useState(false);
  const [rankingError, setRankingError] = useState("");
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [resultsVisible, setResultsVisible] = useState(false);

  const [selectedCandidate, setSelectedCandidate] =
    useState<CandidateDetails | null>(null);

  const [candidateDetailLoading, setCandidateDetailLoading] =
    useState(false);

  const [candidateDetailError, setCandidateDetailError] =
    useState("");

  const [jobMessage, setJobMessage] = useState("");

  const selectedForm = forms.find(
    (form) => form.form_id === selectedFormId
  );

  // Search history state
  const [recentSearches, setRecentSearches] = useState<JobSearch[]>([]);
  const [fullHistory, setFullHistory] = useState<JobSearch[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [showFullHistory, setShowFullHistory] = useState(false);

  // Historical search state
  const [viewingHistoricalSearch, setViewingHistoricalSearch] =
    useState(false);

  const [historicalJobTitle, setHistoricalJobTitle] = useState("");
  const [historicalJobDescription, setHistoricalJobDescription] =
    useState("");

  // Historical JD modal state
  const [showHistoricalJdModal, setShowHistoricalJdModal] =
    useState(false);

  // Handle modal keyboard interaction and background scrolling
  useEffect(() => {
    if (!showHistoricalJdModal) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowHistoricalJdModal(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showHistoricalJdModal]);

  const sortedForms = [...forms].sort((a, b) => {
    return (
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
    );
  });

  const recentForms = sortedForms.slice(0, 2);
  const historyForms = sortedForms.slice(2);

  // Fetch connected Google Forms
  const fetchForms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/integrations/google/forms/");
      setForms(response.data.forms || []);
      setGoogleAccount(response.data.google_account);
    } catch (err) {
      console.error("Failed to fetch Google Forms:", err);
      setError("Unable to load Google Forms. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {

    const params = new URLSearchParams(window.location.search);

    if (params.get("google_connected") === "true") {
      setMessage("Google account connected successfully.");

      params.delete("google_connected");

      const query = params.toString();
      const newUrl =
        window.location.pathname +
        (query ? `?${query}` : "") +
        window.location.hash;

      window.history.replaceState({}, "", newUrl);
    }
    fetchForms();
  }, []);



const [googleConnecting, setGoogleConnecting] = useState(false);
const [reauthorizationRequired, setReauthorizationRequired] =
  useState(false);

const connectGoogleAccount = async () => {
  try {
    setGoogleConnecting(true);
    setReauthorizationRequired(false);
    setError("");

    const response = await api.get(
      "/integrations/google/connect/"
    );

    window.location.href = response.data.authorization_url;

  } catch (err: any) {
    console.error("Google connection failed:", err);

    setError(
      err.response?.data?.error ||
      "Unable to connect your Google account."
    );

    setGoogleConnecting(false);
  }
};

  // Google Picker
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

      const tokenResponse = await api.get(
        "/integrations/google/picker/token/"
      );

      const accessToken = tokenResponse.data.access_token;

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
          if (data.action === window.google.picker.Action.CANCEL) {
            setPickerLoading(false);
            return;
          }

          if (data.action !== window.google.picker.Action.PICKED) {
            setPickerLoading(false);
            return;
          }

          const selectedGoogleForm = data.docs?.[0];

          if (!selectedGoogleForm?.id) {
            setError("Could not identify the selected Google Form.");
            return;
          }

          try {
            setPickerLoading(true);

            const googleFormUrl =
              `https://docs.google.com/forms/d/${selectedGoogleForm.id}/edit`;

            await api.post("/integrations/google/forms/register/", {
              google_form_url: googleFormUrl,
            });

            setMessage(
              `"${selectedGoogleForm.name}" was registered successfully.`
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

          if (err.response?.data?.reauthorization_required) {
      setReauthorizationRequired(true);

            setError(
              "Your Google authorization has expired. Please reconnect your Google account."
            );
          } else {
            setError(
              err.response?.data?.error ||
                err.message ||
                "Unable to open Google Picker."
            );
          }

          setPickerLoading(false);
    }
  };

  // Fetch the latest two JD searches for a form
  async function fetchRecentSearches(formId: string) {
    try {
      setHistoryError("");

      const response = await api.get(
        `/forms/${formId}/jobs/recent/`
      );

      setRecentSearches(response.data.searches || []);
    } catch (err) {
      console.error("Unable to load recent searches:", err);
      setHistoryError("Unable to load recent searches.");
    }
  }

  // Open a form workspace
  const openWorkspace = (formId: string) => {
    setSelectedFormId(formId);

    setJobTitle("");
    setJobDescription("");

    setCandidates([]);
    setResultsVisible(false);

    setJobMessage("");
    setRankingError("");
    setHistoryError("");

    setRecentSearches([]);
    setFullHistory([]);

    setShowFullHistory(false);
    setViewingHistoricalSearch(false);
    setShowHistoricalJdModal(false);

    setHistoricalJobTitle("");
    setHistoricalJobDescription("");

    setSelectedCandidate(null);

    fetchRecentSearches(formId);
  };

  // Close workspace
  const closeWorkspace = () => {
    setSelectedFormId("");

    setCandidates([]);
    setResultsVisible(false);

    setJobMessage("");
    setRankingError("");
    setError("");

    setRecentSearches([]);
    setFullHistory([]);

    setShowFullHistory(false);
    setViewingHistoricalSearch(false);
    setShowHistoricalJdModal(false);

    setHistoricalJobTitle("");
    setHistoricalJobDescription("");

    setSelectedCandidate(null);
  };

  // Synchronize Google Form responses
  const syncForm = async (formId: string) => {
    let progressInterval: number | undefined;

    const fetchProgress = async () => {
      try {
        const response = await api.get(
          `/integrations/google/forms/${formId}/progress/`
        );

        setSyncProgress((prev) => ({
          ...prev,
          [formId]: response.data,
        }));
      } catch (err) {
        console.error("Unable to fetch sync progress:", err);
      }
    };

    try {
      setSyncingForms((prev) => new Set(prev).add(formId));

      setSyncMessages((prev) => ({
        ...prev,
        [formId]: "",
      }));

      setSyncProgress((prev) => ({
        ...prev,
        [formId]: {
          sync_status: "SYNCING",
          sync_stage: "FETCHING_RESPONSES",
          sync_total: 0,
          sync_processed: 0,
          sync_skipped: 0,
          sync_error: null,
        },
      }));

      await fetchProgress();

      progressInterval = window.setInterval(fetchProgress, 1500);

      const response = await api.post(
        `/integrations/google/forms/${formId}/sync/`
      );

      const stats = response.data.stats;

      setSyncMessages((prev) => ({
        ...prev,
        [formId]:
          `Sync completed! ${stats.responses_seen} responses checked, ` +
          `${stats.candidates_created} new candidates created, ` +
          `${stats.resumes_processed} resumes processed, ` +
          `${stats.resumes_skipped} skipped.`,
      }));

      await fetchProgress();
      await fetchForms();
    } catch (err: any) {
        console.error("Form synchronization failed:", err);

        if (err.response?.data?.reauthorization_required) {
          setReauthorizationRequired(true);

          setSyncMessages((prev) => ({
            ...prev,
            [formId]:
              "Google authorization has expired. Please reconnect your Google account.",
          }));
        } else {
          setSyncMessages((prev) => ({
            ...prev,
            [formId]:
              err.response?.data?.error ||
              err.response?.data?.detail ||
              "Synchronization failed. Please try again.",
          }));
        }

        await fetchProgress();
    } finally {
      if (progressInterval !== undefined) {
        window.clearInterval(progressInterval);
      }

      setSyncingForms((prev) => {
        const updated = new Set(prev);
        updated.delete(formId);
        return updated;
      });
    }
  };

  // Rank candidates using a new job description
  const rankCandidates = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!selectedForm) return;

    try {
      setRankingLoading(true);
      setRankingError("");
      setJobMessage("");

      setCandidates([]);
      setResultsVisible(false);

      setViewingHistoricalSearch(false);
      setShowHistoricalJdModal(false);

      setHistoricalJobTitle("");
      setHistoricalJobDescription("");

      setSelectedCandidate(null);

      const response = await api.post("/jobs/", {
        title: jobTitle,
        job_description: jobDescription,
        form_id: selectedForm.form_id,
      });

      setCandidates(response.data.candidates || []);
      setResultsVisible(true);

      setJobMessage(
        `Found ${response.data.total_candidates} relevant candidates.`
      );

      await fetchRecentSearches(selectedForm.form_id);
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

  // Fetch all JD searches for the selected form
  const fetchFullHistory = async () => {
    if (!selectedForm) return;

    try {
      setHistoryLoading(true);
      setHistoryError("");

      const response = await api.get(
        `/forms/${selectedForm.form_id}/jobs/history/`
      );

      setFullHistory(response.data.searches || []);
      setShowFullHistory(true);
    } catch (err) {
      console.error("Unable to load search history:", err);
      setHistoryError("Unable to load full search history.");
    } finally {
      setHistoryLoading(false);
    }
  };

  // Open the saved results of an earlier JD search
  const openHistoricalSearch = async (jobId: number) => {
    try {
      setHistoryLoading(true);
      setHistoryError("");

      setShowHistoricalJdModal(false);

      setSelectedCandidate(null);
      setCandidateDetailError("");

      setCandidates([]);
      setResultsVisible(false);

      const response = await api.get(`/jobs/${jobId}/results/`);

      setCandidates(response.data.candidates || []);
      setResultsVisible(true);

      setHistoricalJobTitle(response.data.title);
      setHistoricalJobDescription(response.data.job_description);

      setJobTitle(response.data.title);
      setJobDescription(response.data.job_description);

      setViewingHistoricalSearch(true);
      setShowFullHistory(false);

      setJobMessage(
        `Showing ${response.data.total_candidates} candidates from the original search.`
      );
    } catch (err: any) {
      console.error("Unable to load historical results:", err);

      setHistoryError(
        err.response?.data?.error ||
          "Unable to load historical search results."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  // Fetch candidate details
  const openCandidateDetails = async (candidateId: number) => {
    if (!selectedForm) return;

    try {
      setCandidateDetailLoading(true);
      setCandidateDetailError("");
      setSelectedCandidate(null);

      const response = await api.get(
        `/forms/${selectedForm.form_id}/candidates/${candidateId}/`
      );

      setSelectedCandidate(response.data);
    } catch (err: any) {
      console.error("Unable to load candidate details:", err);

      setCandidateDetailError(
        err.response?.data?.error ||
          "Unable to load candidate details."
      );
    } finally {
      setCandidateDetailLoading(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await api.post("/auth/logout/");
      window.location.reload();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  // Form card
  const renderFormCard = (form: GoogleForm) => (
    <button
      type="button"
      className="form-card"
      key={form.form_id}
      onClick={() => openWorkspace(form.form_id)}
    >
      <div className="form-card-top">
        <div className="form-icon">
          <svg
            width="23"
            height="23"
            viewBox="0 0 48 48"
            aria-label="Google"
            role="img"
          >
            <path fill="#4285F4" d="M48 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h13.47c-.6 2.96-2.27 5.48-4.73 7.18v6h7.68C44.92 37.78 48 31.7 48 24.55z"/>
            <path fill="#34A853" d="M24 49c6.48 0 11.93-2.15 15.9-5.8l-7.68-6c-2.15 1.45-4.9 2.3-8.22 2.3-6.3 0-11.64-4.25-13.54-9.97H2.54v6.18C6.5 41.9 14.62 49 24 49z"/>
            <path fill="#FBBC05" d="M10.46 29.53A14.4 14.4 0 0 1 9.7 24c0-1.92.33-3.77.76-5.53v-6.18H2.54A24 24 0 0 0 0 24c0 3.87.93 7.53 2.54 10.71l7.92-5.18z"/>
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.72 1.22 9.22 3.6l6.9-6.9C35.93 2.34 30.48 0 24 0 14.62 0 6.5 7.1 2.54 17.29l7.92 5.18C12.36 13.75 17.7 9.5 24 9.5z"/>
          </svg>
        </div>

        <span
          className={`status-pill ${
            form.is_active ? "status-active" : "status-inactive"
          }`}
        >
          {form.sync_status || "Registered"}
        </span>
      </div>

      <h3>{form.title}</h3>

      <p>
        {form.last_synced_at
          ? `Last synced ${new Date(form.last_synced_at).toLocaleString()}`
          : "Not synced yet"}
      </p>

      <span className="open-form-link">Open workspace →</span>
    </button>
  );

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <img className="brand-logo" src={jdLogo} alt="" />
            <span>Resume Filter</span>
          </div>

         <div className="profile-menu-container" ref={profileMenuRef}>
            <button
              className="profile-avatar-button"
              onClick={() => setProfileOpen((open) => !open)}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
            >
              {(currentUser?.username?.trim()?.[0] ||
                currentUser?.email?.trim()?.[0] ||
                "U").toUpperCase()}
            </button>

            {profileOpen && (
              <div className="profile-dropdown">
                <div className="profile-user-info">
                  {currentUser?.username && (
                    <div className="profile-username">
                      {currentUser.username}
                    </div>
                  )}

                  {currentUser?.email && (
                    <div className="profile-email">
                      {currentUser.email}
                    </div>
                  )}
                </div>

                <div className="profile-dropdown-divider" />

                <button
                  className="profile-logout-button"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="main">
        {!selectedForm ? (
          <>
            <section className="dashboard-intro">
              <div>
                <p className="eyebrow">WORKSPACE</p>
                <h1>Your applications</h1>
                <p>
                  Manage your Google Forms and find the right candidates
                  for your roles.
                </p>
              </div>

              <button
                className="primary-button"
                onClick={openGooglePicker}
                disabled={pickerLoading}
              >
                {pickerLoading
                  ? "Opening Google Picker..."
                  : "+ Connect a form"}
              </button>

              <button
                className="secondary-button"
                onClick={connectGoogleAccount}
                disabled={googleConnecting}
              >
                {googleConnecting
                  ? "Connecting..."
                  : reauthorizationRequired
                    ? "Reconnect Google Account"
                    : googleAccount.connected
                      ? `Connected: ${googleAccount.email}`
                      : "Connect Google Account"}
              </button>
            </section>

            {message && <div className="success-message">{message}</div>}
            {error && <div className="error">{error}</div>}

            <section className="forms-section">
              <div className="section-heading">
                <div>
                  <h2>Your forms</h2>
                  <p>Open a form to sync applications or rank candidates.</p>
                </div>

                <button
                  className="secondary-button"
                  onClick={fetchForms}
                  disabled={loading}
                >
                  {loading ? "Refreshing..." : "Refresh"}
                </button>
              </div>

              {loading ? (
                <div className="empty-state">Loading your forms...</div>
              ) : forms.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">+</div>

                  <h3>No forms connected yet</h3>

                  <p>
                    Connect a Google Form to start syncing applications
                    and finding matching candidates.
                  </p>

                  <button
                    className="primary-button"
                    onClick={openGooglePicker}
                    disabled={pickerLoading}
                  >
                    Connect your first form
                  </button>
                </div>
              ) : (
                <>
                  <div className="forms-list">
                    {recentForms.map(renderFormCard)}
                  </div>

                  {historyForms.length > 0 && (
                    <section className="history-section">
                      <button
                        className="history-toggle"
                        onClick={() =>
                          setHistoryExpanded(!historyExpanded)
                        }
                        aria-expanded={historyExpanded}
                      >
                        <span>
                          <strong>History</strong>

                          <small>
                            {historyForms.length} older{" "}
                            {historyForms.length === 1 ? "form" : "forms"}
                          </small>
                        </span>

                        <span className="history-action">
                          {historyExpanded
                            ? "Show less ↑"
                            : "Show more ↓"}
                        </span>
                      </button>

                      {historyExpanded && (
                        <div className="forms-list history-list">
                          {historyForms.map(renderFormCard)}
                        </div>
                      )}
                    </section>
                  )}
                </>
              )}
            </section>
          </>
        ) : (
          <section className="workspace">
           <button
              className="back-button"
              onClick={() => {
                if (viewingHistoricalSearch) {
                  setCandidates([]);
                  setResultsVisible(false);
                  setViewingHistoricalSearch(false);
                  setShowHistoricalJdModal(false);

                  setHistoricalJobTitle("");
                  setHistoricalJobDescription("");

                  setSelectedCandidate(null);
                  setJobMessage("");
                  setCandidateDetailError("");

                  return;
                }

                closeWorkspace();
              }}
            >
              {viewingHistoricalSearch ? "← Back to form" : "← Back to forms"}
            </button>

            <div className="workspace-heading">
              <div>
                <p className="eyebrow">FORM WORKSPACE</p>
                <h1>{selectedForm.title}</h1>

                <p>
                  Manage applications collected through this Google Form.
                </p>
              </div>

              <span
                className={`status-pill ${
                  selectedForm.is_active
                    ? "status-active"
                    : "status-inactive"
                }`}
              >
                {selectedForm.sync_status || "Registered"}
              </span>
            </div>

            {/* Full search history view */}
            {showFullHistory ? (
              <section className="full-history-view">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">SEARCH ARCHIVE</p>
                    <h2>All job description searches</h2>

                    <p>
                      Open a previous search to view its saved ranking results.
                    </p>
                  </div>

                  <button
                    className="secondary-button"
                    onClick={() => setShowFullHistory(false)}
                  >
                    ← Back to workspace
                  </button>
                </div>

                {historyError && (
                  <div className="error">{historyError}</div>
                )}

                {historyLoading ? (
                  <div className="empty-state">
                    Loading search history...
                  </div>
                ) : fullHistory.length === 0 ? (
                  <div className="empty-state">
                    No previous searches found for this form.
                  </div>
                ) : (
                  <div className="full-history-list">
                    {fullHistory.map((search) => (
                      <button
                        key={search.job_id}
                        className="full-history-item"
                        onClick={() =>
                          openHistoricalSearch(search.job_id)
                        }
                      >
                        <div>
                          <h3>{search.title}</h3>

                          <p>
                            {new Date(search.created_at).toLocaleString()}
                            {" · "}
                            {search.total_candidates} candidates
                          </p>
                        </div>

                        <span>View results →</span>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <>
                <div className="workspace-grid">
                  {/* Synchronization card */}
                  <section className="workspace-card sync-card">
                    <div className="card-icon">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-label="Synchronize"
                        role="img"
                      >
                        <path d="M20 7v5h-5" />
                        <path d="M4 17v-5h5" />
                        <path d="M5.64 5.64A9 9 0 0 1 20 12" />
                        <path d="M18.36 18.36A9 9 0 0 1 4 12" />
                      </svg>
                    </div>

                    <h2>Synchronize applications</h2>

                    <p>
                      Fetch the latest responses and process newly submitted
                      resumes from this form.
                    </p>

                    <p className="last-synced">
                      Last synced:{" "}
                      {selectedForm.last_synced_at
                        ? new Date(
                            selectedForm.last_synced_at
                          ).toLocaleString()
                        : "Never"}
                    </p>

                    <button
                      className="secondary-button"
                      onClick={() => syncForm(selectedForm.form_id)}
                      disabled={
                        syncingForms.has(selectedForm.form_id) ||
                        !selectedForm.is_active
                      }
                    >
                      {syncingForms.has(selectedForm.form_id)
                        ? "Synchronizing..."
                        : "Sync applications"}
                    </button>

                    {syncingForms.has(selectedForm.form_id) && (
                      <div className="sync-progress">
                        <div className="sync-progress-heading">
                          <span>Synchronizing applications</span>
                          <span className="sync-spinner"></span>
                        </div>

                        <div className="sync-progress-bar">
                          <div className="sync-progress-indicator"></div>
                        </div>

                        <p>
                          {syncProgress[selectedForm.form_id]?.sync_stage ===
                          "FETCHING_RESPONSES"
                            ? "Fetching Google Form responses..."
                            : "Processing resumes..."}
                        </p>

                        <p className="sync-progress-count">
                          {syncProgress[selectedForm.form_id]?.sync_processed || 0}{" "}
                          resumes processed
                          {" · "}
                          {syncProgress[selectedForm.form_id]?.sync_skipped || 0}{" "}
                          skipped
                        </p>
                      </div>
                    )}

                    {syncMessages[selectedForm.form_id] && (
                      <div className="sync-feedback">
                        {syncMessages[selectedForm.form_id]}
                      </div>
                    )}
                  </section>

                  {/* Ranking card / saved search card */}
                  <section className="workspace-card ranking-card">
                    {viewingHistoricalSearch ? (
                      <>
                        <div className="card-icon">◷</div>

                        <p className="eyebrow">SAVED SEARCH</p>

                        <h2>{historicalJobTitle}</h2>

                        <p>
                          These are the original results saved when this
                          search was run. The ranking will not be recalculated.
                        </p>

                        <div className="historical-job-description">
                          <div className="historical-jd-preview">
                            <strong>Original job description</strong>

                            <p>
                              {historicalJobDescription.length > 210
                                ? historicalJobDescription
                                    .slice(0, 210)
                                    .trimEnd() + "…"
                                : historicalJobDescription}
                            </p>
                          </div>

                          <button
                            type="button"
                            className="jd-preview-button"
                            onClick={() =>
                              setShowHistoricalJdModal(true)
                            }
                          >
                            Read full description
                            <span aria-hidden="true">↗</span>
                          </button>
                        </div>

                        
                      </>
                    ) : (
                      <>
                        <div className="card-icon google-star">
                          <svg
                            width="28"
                            height="28"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-label="AI sparkle"
                            role="img"
                          >
                            <path d="M12 1.5C10.9 7.1 8.6 9.4 3 10.5c5.6 1.1 7.9 3.4 9 9 1.1-5.6 3.4-7.9 9-9-5.6-1.1-7.9-3.4-9-9Z" />
                            <path d="M19 15.5c-.4 2-1.2 2.8-3.2 3.2 2 .4 2.8 1.2 3.2 3.2.4-2 1.2-2.8 3.2-3.2-2-.4-2.8-1.2-3.2-3.2Z" />
                          </svg>
                        </div>

                        <h2>Find matching candidates</h2>

                        <p>
                          Add a job description to rank candidates submitted
                          through this form.
                        </p>

                        <form onSubmit={rankCandidates}>
                          <div className="field">
                            <label htmlFor="job-title">Job title</label>

                            <input
                              id="job-title"
                              type="text"
                              value={jobTitle}
                              onChange={(e) =>
                                setJobTitle(e.target.value)
                              }
                              placeholder="e.g. Backend Engineer"
                              required
                            />
                          </div>

                          <div className="field">
                            <label htmlFor="job-description">
                              Job description
                            </label>

                            <textarea
                              id="job-description"
                              value={jobDescription}
                              onChange={(e) =>
                                setJobDescription(e.target.value)
                              }
                              placeholder="Describe the role, required skills, experience, and qualifications..."
                              rows={7}
                              required
                            />
                          </div>

                          <button
                            className="primary-button rank-button"
                            type="submit"
                            disabled={
                              rankingLoading || !selectedForm.is_active
                            }
                          >
                            {rankingLoading
                              ? "Finding candidates..."
                              : "Find Top 100 Candidates"}
                          </button>
                        </form>

                        {jobMessage && (
                          <div className="success-message">
                            {jobMessage}
                          </div>
                        )}

                        {rankingError && (
                          <div className="error">{rankingError}</div>
                        )}
                      </>
                    )}
                  </section>
                </div>

                {/* Recent JD searches */}
                {!viewingHistoricalSearch && (
                  <section className="search-history-section">
                    <div className="section-heading">
                      <div>
                        <p className="eyebrow">PREVIOUS SEARCHES</p>
                        <h2>Recent Searches</h2>

                        <p>
                          Your latest job description searches for this form.
                        </p>
                      </div>

                      <button
                        className="secondary-button"
                        onClick={fetchFullHistory}
                        disabled={historyLoading}
                      >
                        {historyLoading
                          ? "Loading..."
                          : "Show Full History →"}
                      </button>
                    </div>

                    {historyError && (
                      <div className="error">{historyError}</div>
                    )}

                    {recentSearches.length === 0 ? (
                      <div className="empty-state">
                        No previous searches yet. Your completed JD searches
                        will appear here.
                      </div>
                    ) : (
                      <div className="recent-search-list">
                        {recentSearches.slice(0, 2).map((search) => (
                          <button
                            key={search.job_id}
                            className="recent-search-card"
                            onClick={() =>
                              openHistoricalSearch(search.job_id)
                            }
                          >
                            <div>
                              <h3>{search.title}</h3>

                              <p>
                                {new Date(
                                  search.created_at
                                ).toLocaleString()}
                                {" · "}
                                {search.total_candidates} candidates
                              </p>
                            </div>

                            <span>View results →</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </section>
                )}
              </>
            )}

            {/* Candidate results */}
            {resultsVisible && (
              <section className="results-section">
                {viewingHistoricalSearch && (
                  <div className="historical-search-banner">
                    <div>
                      <p className="eyebrow">HISTORICAL RESULTS</p>

                      <h3>{historicalJobTitle}</h3>

                      <p>Original ranking saved from this search.</p>
                    </div>

                   
                  </div>
                )}

                <div className="section-heading">
                  <div>
                    <p className="eyebrow">
                      {viewingHistoricalSearch
                        ? "SAVED RANKING"
                        : "RANKING RESULTS"}
                    </p>

                    <h2>
                      {viewingHistoricalSearch
                        ? "Previously matched candidates"
                        : "Matching candidates"}
                    </h2>

                    <p>{jobMessage}</p>
                  </div>
                </div>

                <div className="candidate-table-wrap">
                  <table className="candidate-table">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Candidate</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Relevance score</th>
                      </tr>
                    </thead>

                    <tbody>
                      {candidates.map((candidate, index) => (
                        <tr
                          key={candidate.candidate_id}
                          className="clickable-candidate"
                          onClick={() =>
                            openCandidateDetails(candidate.candidate_id)
                          }
                          tabIndex={0}
                          onKeyDown={(event) => {
                            if (
                              event.key === "Enter" ||
                              event.key === " "
                            ) {
                              event.preventDefault();

                              openCandidateDetails(
                                candidate.candidate_id
                              );
                            }
                          }}
                        >
                          <td>
                            <span className="rank-number">
                              #{index + 1}
                            </span>
                          </td>

                          <td>
                            {candidate.name || "Unnamed Candidate"}
                          </td>

                          <td>{candidate.email || "—"}</td>
                          <td>{candidate.phone || "—"}</td>

                          <td className="score-cell">
                            {Number(
                              candidate.relevance_score
                            ).toFixed(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {candidateDetailLoading && (
                  <div className="candidate-detail-loading">
                    Loading original application response...
                  </div>
                )}

                {candidateDetailError && (
                  <div className="error">{candidateDetailError}</div>
                )}

                {/* Candidate details */}
                {selectedCandidate && (
                  <section className="candidate-details">
                    <div className="candidate-details-heading">
                      <div>
                        <p className="eyebrow">APPLICATION DETAILS</p>

                        <h2>
                          {selectedCandidate.candidate.name ||
                            "Unnamed Candidate"}
                        </h2>

                        <p>{selectedCandidate.form_title}</p>
                      </div>

                      <button
                        className="secondary-button"
                        onClick={() => setSelectedCandidate(null)}
                      >
                        Close details
                      </button>
                    </div>

                    <div className="candidate-info-grid">
                      <div className="detail-card">
                        <span>Email</span>

                        <strong>
                          {selectedCandidate.candidate.email ||
                            "Not provided"}
                        </strong>
                      </div>

                      <div className="detail-card">
                        <span>Phone</span>

                        <strong>
                          {selectedCandidate.candidate.phone ||
                            "Not provided"}
                        </strong>
                      </div>

                      <div className="detail-card">
                        <span>Submitted</span>

                        <strong>
                          {selectedCandidate.response.lastSubmittedTime
                            ? new Date(
                                selectedCandidate.response.lastSubmittedTime
                              ).toLocaleString()
                            : "Unavailable"}
                        </strong>
                      </div>
                    </div>

                    <h3 className="details-section-title">
                      Original Google Form response
                    </h3>

                    <div className="answers-list">
                      {Object.entries(
                        selectedCandidate.response.answers || {}
                      ).map(([questionId, answer]) => {
                        const question =
                          selectedCandidate.question_titles[questionId] ||
                          `Question ${questionId}`;

                        const textAnswers =
                          answer.textAnswers?.answers || [];

                        const fileAnswers =
                          answer.fileUploadAnswers?.answers || [];

                        return (
                          <div
                            className="answer-card"
                            key={questionId}
                          >
                            <h4>{question}</h4>

                            {textAnswers.map((item, index) => (
                              <p key={index}>{item.value}</p>
                            ))}

                            {fileAnswers.map((file, index) => (
                              <p key={index}>
                                <a
                                  href={`https://drive.google.com/open?id=${encodeURIComponent(
                                    file.fileId
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(event) =>
                                    event.stopPropagation()
                                  }
                                >
                                  {file.fileName ||
                                    "Open uploaded file"}{" "}
                                  ↗
                                </a>
                              </p>
                            ))}

                            {textAnswers.length === 0 &&
                              fileAnswers.length === 0 && (
                                <p>No answer provided.</p>
                              )}
                          </div>
                        );
                      })}
                    </div>

                    <h3 className="details-section-title">
                      Uploaded resumes
                    </h3>

                    {selectedCandidate.resumes.length > 0 ? (
                      <div className="answers-list">
                        {selectedCandidate.resumes.map((resume) => (
                          <div
                            className="answer-card"
                            key={resume.id}
                          >
                            <p>
                              <strong>{resume.file_name}</strong>
                            </p>

                            {resume.google_drive_file_id && (
                              <a
                                href={`https://drive.google.com/open?id=${encodeURIComponent(
                                  resume.google_drive_file_id
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Open in Google Drive ↗
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p>No uploaded resumes found.</p>
                    )}
                  </section>
                )}
              </section>
            )}
          </section>
        )}
      </main>

      {/* Historical job description modal */}
      {showHistoricalJdModal && (
        <div
          className="jd-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowHistoricalJdModal(false);
            }
          }}
        >
          <section
            className="jd-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="historical-jd-modal-title"
          >
            <header className="jd-modal-header">
              <div>
                <p className="eyebrow">SAVED SEARCH</p>

                <h2 id="historical-jd-modal-title">
                  Original job description
                </h2>

                <p className="jd-modal-subtitle">
                  {historicalJobTitle}
                </p>
              </div>

              <button
                type="button"
                className="jd-modal-close"
                aria-label="Close job description"
                onClick={() => setShowHistoricalJdModal(false)}
              >
                ×
              </button>
            </header>

            <div className="jd-modal-content">
              {historicalJobDescription}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

// export default function App() {
//   const [authenticated, setAuthenticated] = useState<boolean | null>(
//     null
//   );

//   const checkAuthentication = async () => {
//     try {
//       await api.get("/auth/me/");
//       setAuthenticated(true);
//     } catch {
//       setAuthenticated(false);
//     }
//   };

//   useEffect(() => {
//     const params = new URLSearchParams(window.location.search);
//     const authResult = params.get("auth");

//     if (authResult) {
//       window.history.replaceState({}, "", window.location.pathname);
//     }

//     checkAuthentication();
//   }, []);

//   if (authenticated === null) {
//     return (
//       <p style={{ textAlign: "center", marginTop: "80px" }}>
//         Checking session...
//       </p>
//     );
//   }

//   if (!authenticated) {
//     return <AuthPage onAuthenticated={() => setAuthenticated(true)} />;
//   }

//   return <Dashboard />;
// }


export default function App() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(
    null
  );

  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  const checkAuthentication = async () => {
    try {
      const response = await api.get("/auth/me/");

      setCurrentUser({
        username: response.data.username || "",
        email: response.data.email || "",
      });

      setAuthenticated(true);
    } catch {
      setCurrentUser(null);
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
    return (
      <p style={{ textAlign: "center", marginTop: "80px" }}>
        Checking session...
      </p>
    );
  }

  if (!authenticated) {
    return <AuthPage onAuthenticated={checkAuthentication} />;
  }

  return <Dashboard currentUser={currentUser} />;
}