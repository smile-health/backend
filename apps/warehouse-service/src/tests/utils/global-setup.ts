import axios from "axios"

// Tes API butuh server dan akun uji dari env. Tanpa itu, tes API dilewati dan tidak ada login.
export const BASE_URL = process.env.TEST_API_BASE_URL ?? ""
export const BASE_URL_AUTH = process.env.TEST_API_AUTH_URL ?? BASE_URL
export const TEST_CREDS = {
  username: process.env.TEST_API_USERNAME ?? "",
  password: process.env.TEST_API_PASSWORD ?? "",
}
export const HAS_TEST_API = Boolean(
  BASE_URL && TEST_CREDS.username && TEST_CREDS.password
)
export const BASE_HEADER_AUTH = {
  Authorization: "",
  "Content-Type": "application/x-www-form-urlencoded",
  "Device-Type": "web",
}
export const BASE_HEADERS = {
  Authorization: "",
  "Content-Type": "application/json",
  "Device-Type": "web",
}

export async function login() {
  const LOGIN_URL = `${BASE_URL_AUTH}/auth/login`
  const response = await axios.post(LOGIN_URL, TEST_CREDS, {
    headers: BASE_HEADER_AUTH,
  })

  return `Bearer ${response.data.authDetails.access_token}`
}

export async function setup() {
  if (!HAS_TEST_API) {
    console.info("TEST_API_* belum diisi, tes API dilewati.")
    return
  }

  const startTime = performance.now()

  BASE_HEADERS.Authorization = await login()
  BASE_HEADERS["Content-Type"] = "application/json"

  const timeTaken = performance.now() - startTime
  console.info(`setup took ${timeTaken.toFixed(0)} ms.`)
}

export async function teardown() {
  process.exit(0)
}
