import axios from 'axios'

const localFastApi = axios.create({
  baseURL: import.meta.env.VITE_LOCAL_FAST_API_URL,
  timeout: 5000,
  headers: { 'Content-Type': 'application/json' },
})

export default localFastApi
