export const API_BASE_URL = import.meta.env.PROD
  ? "https://api.servicehub.adilkk.online/api"
  : "http://localhost:5000/api";

export const API_ORIGIN = import.meta.env.PROD
  ? "https://api.servicehub.adilkk.online"
  : "http://localhost:5000";