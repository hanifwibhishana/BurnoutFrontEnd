export async function predict(file) {
  const base = import.meta.env.VITE_API_URL || 'https://hanifwibhishana-fastapi-burnout-detection.hf.space/'
  const url = `${base.replace(/\/$/, '')}/api/predict`
  const form = new FormData()
  form.append('file', file, file.name)

  let res
  try {
    res = await fetch(url, {
      method: 'POST',
      body: form,
    })
  } catch {
    throw new Error(
      `Tidak dapat terhubung ke backend. Pastikan server FastAPI aktif di ${base} dan CORS sudah benar.`
    )
  }

  if (!res.ok) {
    const text = await res.text()
    try {
      const parsed = JSON.parse(text)
      if (parsed?.detail) {
        throw new Error(parsed.detail)
      }
    } catch {
      // biarkan fallback ke text mentah
    }
    throw new Error(text || `HTTP ${res.status}`)
  }

  return res.json()
}
