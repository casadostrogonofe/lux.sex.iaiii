import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL || ""}/api`;
const DOOR_KEY = "lux-door-code";

export const getDoorCode = () => sessionStorage.getItem(DOOR_KEY) || "";
export const setDoorCode = (code) =>
  code ? sessionStorage.setItem(DOOR_KEY, code) : sessionStorage.removeItem(DOOR_KEY);

const door = () => ({ headers: { "X-Door-Code": getDoorCode() } });

export const errorMessage = (err, fallback = "Algo deu errado. Tente novamente.") => {
  const detail = err?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return "Verifique os dados informados.";
  return fallback;
};

export const formatPartyDate = (iso, lang = "pt-BR") =>
  iso
    ? new Date(iso).toLocaleString(lang, {
        weekday: "long",
        day: "2-digit",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/Sao_Paulo",
      })
    : "";

export const qrUrl = (code) => `${API}/tickets/${code}/qr.png`;

export const fetchParties = async () => (await axios.get(`${API}/parties`)).data || [];
export const fetchParty = async (slug) => (await axios.get(`${API}/parties/${slug}`)).data;
export const fetchAvailability = async (slug) =>
  (await axios.get(`${API}/parties/${slug}/availability`)).data;
export const claimTicket = async (slug, body) =>
  (await axios.post(`${API}/parties/${slug}/tickets`, body)).data;
export const fetchTicket = async (code) => (await axios.get(`${API}/tickets/${code}`)).data;

export const doorLogin = async (code) =>
  axios.post(`${API}/door/login`, {}, { headers: { "X-Door-Code": code } });
export const fetchDoorParties = async () => (await axios.get(`${API}/door/parties`, door())).data || [];
export const fetchGuests = async (slug) =>
  (await axios.get(`${API}/door/parties/${slug}/tickets`, door())).data;
export const issueCourtesy = async (slug, body) =>
  (await axios.post(`${API}/door/parties/${slug}/courtesies`, body, door())).data;
export const resendTicket = async (code) =>
  (await axios.post(`${API}/door/tickets/${code}/resend`, {}, door())).data;
export const checkinTicket = async (code, partySlug) =>
  (await axios.post(`${API}/door/checkin`, { code, party_slug: partySlug }, door())).data;

export const downloadGuestsCsv = async (slug) => {
  const { data } = await axios.get(`${API}/door/parties/${slug}/export.csv`, {
    ...door(),
    responseType: "blob",
  });
  const url = URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url;
  a.download = `convidados-${slug}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};
