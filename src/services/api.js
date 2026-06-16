import axios from 'axios'

const BASE_URL = 'https://testuser1-task1-3847.infra.wsk17.dev'
const TOKEN_KEY = 'ai_client_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function saveToken(token) {
  const trimmed = token.trim()
  if (trimmed) localStorage.setItem(TOKEN_KEY, trimmed)
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export function hasToken() {
  return Boolean(getToken())
}

export function getErrorMessage(error) {
  const status = error?.response?.status || error?.status
  const detail = error?.response?.data?.detail

  if (status === 400) return detail || '400 Bad Request: введены неверные данные. Проверьте поля формы.'
  if (status === 401) return detail || '401 Unauthorized: API token недействителен. Введите новый токен.'
  if (status === 403) return detail || '403 Forbidden: квота исчерпана. Подождите до следующего месяца или увеличьте квоту.'
  if (status === 404) return detail || '404 Not Found: ресурс не найден.'
  if (status === 503) return detail || '503 Service Unavailable: сервис временно недоступен. Попробуйте позже.'

  if (error?.message === 'Network Error') {
    return 'Ошибка сети: сервер недоступен или браузер заблокировал запрос. Проверьте интернет и CORS.'
  }

  return detail || 'Произошла неизвестная ошибка. Попробуйте еще раз.'
}

function apiError(status) {
  return { response: { status } }
}

function checkToken() {
  if (!getToken()) throw apiError(401)
}

function checkText(text) {
  if (!text || !text.trim()) throw apiError(400)
}

function absoluteUrl(url) {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url
  return `${BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`
}

const http = axios.create({ baseURL: BASE_URL })

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers['X-API-TOKEN'] = token
  return config
})

export async function getServices() {
  return [
    { name: 'ChatterBlast', description: 'Чат-бот для общения с пользователем.', path: '/chatterblast' },
    { name: 'DreamWeaver', description: 'Генератор изображений по текстовому описанию.', path: '/dreamweaver' },
    { name: 'MindReader', description: 'Распознавание объектов на загруженном изображении.', path: '/mindreader' },
  ].sort((a, b) => a.name.localeCompare(b.name))
}

// -----------------------------
// ChatterBlast
// -----------------------------
export async function sendChatMessage({ message, conversationId }) {
  checkToken()
  checkText(message)

  const body = { prompt: message.trim() }

  const { data } = conversationId
    ? await http.put(`/api/chat/conversation/${conversationId}`, body)
    : await http.post('/api/chat/conversation', body)

  return {
    conversationId: data.conversation_id,
    response: data.response || '',
    isFinal: Boolean(data.is_final),
  }
}

export async function pollChatAnswer(conversationId) {
  checkToken()
  if (!conversationId) throw apiError(400)

  const { data } = await http.get(`/api/chat/conversation/${conversationId}`)

  return {
    partialAnswer: data.response || '',
    done: Boolean(data.is_final),
  }
}

// -----------------------------
// DreamWeaver
// -----------------------------
export async function startImageGeneration(prompt) {
  checkToken()
  checkText(prompt)

  const { data } = await http.post('/api/imagegeneration/generate', {
    text_prompt: prompt.trim(),
  })

  return { jobId: data.job_id }
}

export async function startImageAction(resourceId, action) {
  checkToken()
  if (!resourceId) throw apiError(400)

  const paths = {
    upscale: '/api/imagegeneration/upscale',
    zoomIn: '/api/imagegeneration/zoom/in',
    zoomOut: '/api/imagegeneration/zoom/out',
  }

  const path = paths[action]
  if (!path) throw apiError(400)

  const { data } = await http.post(path, { resource_id: resourceId })
  return { jobId: data.job_id }
}

export async function pollImageGeneration(jobId) {
  checkToken()
  if (!jobId) throw apiError(400)

  const { data } = await http.get(`/api/imagegeneration/status/${jobId}`)
  const isFinished = data.status === 'finished' || data.progress >= 100

  if (!isFinished) {
    return {
      progress: data.progress || 0,
      previewImage: absoluteUrl(data.image_url),
      finalImage: '',
      resourceId: '',
      done: false,
    }
  }

  const result = await getImageResult(jobId)

  return {
    progress: 100,
    previewImage: absoluteUrl(data.image_url),
    finalImage: result.imageUrl,
    resourceId: result.resourceId,
    done: true,
  }
}

export async function getImageResult(jobId) {
  checkToken()
  if (!jobId) throw apiError(400)

  const { data } = await http.get(`/api/imagegeneration/result/${jobId}`)

  return {
    resourceId: data.resource_id,
    imageUrl: absoluteUrl(data.image_url),
  }
}

// -----------------------------
// MindReader
// -----------------------------
export async function recognizeObjects(file) {
  checkToken()
  if (!file) throw apiError(400)

  const formData = new FormData()
  formData.append('image', file)

  const { data } = await http.post('/api/imagerecognition/recognize', formData)
  const objects = Array.isArray(data.objects) ? data.objects : []

  return {
    count: objects.length,
    objects: objects.map((item) => ({
      name: item.name || 'Object',
      probability: item.probability,
      boundingBox: item.bounding_box || { x: 0, y: 0, width: 0, height: 0 },
    })),
  }
}
