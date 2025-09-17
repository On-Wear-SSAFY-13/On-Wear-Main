import axios from 'axios'

const fastApi = axios.create({
  baseURL: import.meta.env.VITE_FAST_API_URL,
  timeout: 50000,
  headers: { 'Content-Type': 'application/json' },
})

export default fastApi
