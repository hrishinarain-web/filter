
// import axios from "axios";

// function getCookie(name: string): string | null {
//   const cookies = document.cookie.split(";");

//   for (const cookie of cookies) {
//     const [key, ...value] = cookie.trim().split("=");

//     if (key === name) {
//       return decodeURIComponent(value.join("="));
//     }
//   }

//   return null;
// }

// const api = axios.create({
//   baseURL: `${import.meta.env.VITE_API_BASE_URL}/api`,
//   withCredentials: true,
// });

// api.interceptors.request.use((config) => {
//   const csrfToken = getCookie("csrftoken");

//   if (csrfToken) {
//     config.headers["X-CSRFToken"] = csrfToken;
//   }

//   return config;
// });

// export default api;




import axios from "axios";

// function getCookie(name: string): string | null {
//   const cookies = document.cookie.split(";");

//   for (const cookie of cookies) {
//     const [key, ...value] = cookie.trim().split("=");

//     if (key === name) {
//       return decodeURIComponent(value.join("="));
//     }
//   }

//   return null;
// }

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/api`,
  withCredentials: true,
});

api.interceptors.request.use(async (config) => {
  const method = config.method?.toLowerCase();
  if (["post", "put", "patch", "delete"].includes(method ?? "")) {
    const { data } = await api.get<{ csrfToken: string }>("/auth/csrf/");
    config.headers["X-CSRFToken"] = data.csrfToken;
  }

  return config;
});

export default api;
