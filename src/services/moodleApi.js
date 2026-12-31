const DEFAULT_MOODLE_URL = 'http://moodle.test'
const API_PATH = '/webservice/rest/server.php'
const TOKEN = import.meta.env.VITE_MOODLE_TOKEN?.trim()

function sanitizeMoodleUrl(value) {
  let candidate = value.trim()
  const markdownLink = candidate.match(/^\[[^\]]+\]\((https?:\/\/[^)\s]+)\)$/i)
  if (markdownLink) candidate = markdownLink[1]
  candidate = candidate.replace(/^<(.+)>$/, '$1')

  try {
    const url = new URL(candidate)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null
    return `${url.origin}${url.pathname.replace(/\/+$/, '')}`
  } catch {
    return null
  }
}

const configuredMoodleUrl = import.meta.env.VITE_MOODLE_URL?.trim()
const sanitizedMoodleUrl = configuredMoodleUrl ? sanitizeMoodleUrl(configuredMoodleUrl) : DEFAULT_MOODLE_URL
export const MOODLE_URL = sanitizedMoodleUrl || DEFAULT_MOODLE_URL
export const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL?.trim() || ''
const MOODLE_URL_ERROR = configuredMoodleUrl && !sanitizedMoodleUrl
  ? 'VITE_MOODLE_URL must be an absolute http:// or https:// Moodle site URL.'
  : ''
const API_ENDPOINT = import.meta.env.DEV
  ? `/moodle-api${API_PATH}`
  : `${MOODLE_URL}${API_PATH}`

function extractError(payload) {
  if (payload && typeof payload === 'object' && (payload.exception || payload.errorcode || payload.message)) {
    const code = payload.errorcode || payload.exception
    const message = payload.message || 'Moodle rejected the API request.'
    return `Moodle API error${code ? ` (${code})` : ''}: ${message}`
  }
  return null
}

async function callMoodle(wsfunction, params = {}) {
  if (MOODLE_URL_ERROR) throw new Error(MOODLE_URL_ERROR)
  if (!TOKEN || TOKEN === 'YOUR_MOODLE_WS_TOKEN') {
    throw new Error('Moodle web service token is not configured. Set VITE_MOODLE_TOKEN.')
  }

  const body = new URLSearchParams({
    wstoken: TOKEN,
    moodlewsrestformat: 'json',
    wsfunction,
  })

  Object.entries(params).forEach(([key, value]) => body.set(key, value))

  let response
  try {
    response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    })
  } catch {
    throw new Error('Unable to connect to Moodle. Check the Cloudflare Tunnel, network, and Moodle CORS settings.')
  }

  if (!response.ok) {
    throw new Error(`Moodle server responded with HTTP ${response.status}.`)
  }

  let payload
  try {
    payload = await response.json()
  } catch {
    throw new Error('Moodle returned an unreadable response instead of JSON.')
  }
  const apiError = extractError(payload)
  if (apiError) throw new Error(apiError)
  return payload
}

function stripHtml(value = '') {
  const element = document.createElement('div')
  element.innerHTML = value
  return (element.textContent || element.innerText || '').replace(/\s+/g, ' ').trim()
}

export async function fetchLiveMoodleData() {
  const [courseResponse, usersResponse] = await Promise.all([
    callMoodle('core_course_get_courses'),
    callMoodle('core_user_get_users', {
      'criteria[0][key]': 'email',
      'criteria[0][value]': '%',
    }),
  ])

  if (!Array.isArray(courseResponse)) {
    throw new Error('Moodle returned an unexpected course list.')
  }

  const courses = courseResponse
    .filter((course) => course.id !== 1)
    .map((course) => ({
      id: course.id,
      fullname: course.fullname || '',
      shortname: course.shortname || '',
      categoryid: course.categoryid,
      summary: stripHtml(course.summary).slice(0, 220),
    }))

  const users = usersResponse?.users
  if (!Array.isArray(users)) {
    throw new Error('Moodle returned an unexpected user list.')
  }

  const studentIds = new Set(
    users
      .map((user) => user.id)
      .filter((id) => id !== undefined && id !== null),
  )

  return {
    courses,
    activeCourses: courses.length,
    studentsEnrolled: studentIds.size,
    syncedAt: new Date(),
  }
}
