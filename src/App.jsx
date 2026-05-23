import React, { useEffect, useRef, useState } from 'react'
import { predict } from './api'

export default function App() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const [source, setSource] = useState('upload')
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [cameraOn, setCameraOn] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function setNewFile(newFile) {
    setFile(newFile)
    setResult(null)
    setError(null)

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    if (newFile) {
      setPreviewUrl(URL.createObjectURL(newFile))
      return
    }

    setPreviewUrl('')
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null
    }

    setCameraOn(false)
  }

  async function startCamera() {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })

      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setCameraOn(true)
    } catch (err) {
      setError(
        err.message || 'Tidak bisa akses kamera. Pastikan izin kamera sudah diberikan.'
      )
    }
  }

  function handleSourceChange(nextSource) {
    setSource(nextSource)
    setResult(null)
    setError(null)
    setNewFile(null)

    if (nextSource === 'camera') {
      return
    }

    stopCamera()
  }

  async function capturePhoto() {
    if (!videoRef.current) return

    const video = videoRef.current
    const width = video.videoWidth
    const height = video.videoHeight
    if (!width || !height) {
      setError('Kamera belum siap, coba lagi dalam beberapa detik.')
      return
    }

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      setError('Tidak dapat memproses hasil kamera.')
      return
    }

    ctx.drawImage(video, 0, 0, width, height)
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError('Gagal mengambil foto dari kamera.')
          return
        }

        const capturedFile = new File([blob], `camera-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        })
        setNewFile(capturedFile)
      },
      'image/jpeg',
      0.9
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!file) return
    setLoading(true)
    setResult(null)
    setError(null)
    try {
      const res = await predict(file)
      setResult(res)
    } catch (err) {
      setError(err.message || String(err))
    } finally {
      setLoading(false)
    }
  }

  const predictionText = result?.prediction ?? '-'
  const confidencePercent =
    typeof result?.confidence === 'number' ? `${(result.confidence * 100).toFixed(2)}%` : '-'
  const isBurnout = predictionText.toLowerCase().trim() === 'burnout'

  return (
    <div className="page">
      <div className="orb orb-one" />
      <div className="orb orb-two" />

      <main className="container">
        <header className="hero">
          <p className="eyebrow">BurnoutSense</p>
          <h1>Deteksi Burnout Dari Wajah</h1>
          <p className="hero-subtitle">
            Upload foto atau ambil langsung dari kamera, lalu sistem akan menganalisis kondisi
            burnout.
          </p>
        </header>

        <section className="panel">
          <div className="source-switch">
            <button
              type="button"
              className={source === 'upload' ? 'source-btn active' : 'source-btn'}
              onClick={() => handleSourceChange('upload')}
            >
              Upload Gambar
            </button>
            <button
              type="button"
              className={source === 'camera' ? 'source-btn active' : 'source-btn'}
              onClick={() => handleSourceChange('camera')}
            >
              Ambil dari Kamera
            </button>
          </div>

          <form onSubmit={handleSubmit} className="form">
            {source === 'upload' && (
              <label className="file-input-wrap">
                <span>Pilih file gambar</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setNewFile(e.target.files?.[0] ?? null)}
                />
              </label>
            )}

            {source === 'camera' && (
              <div className="camera-block">
                <video ref={videoRef} autoPlay playsInline muted className="camera-preview" />
                <div className="camera-actions">
                  {!cameraOn ? (
                    <button type="button" onClick={startCamera}>
                      Nyalakan Kamera
                    </button>
                  ) : (
                    <>
                      <button type="button" onClick={capturePhoto}>
                        Ambil Foto
                      </button>
                      <button type="button" className="secondary" onClick={stopCamera}>
                        Matikan Kamera
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            <button type="submit" className="submit-btn" disabled={!file || loading}>
              {loading ? 'Memproses...' : 'Kirim & Prediksi'}
            </button>
          </form>
        </section>

        {previewUrl && (
          <section className="panel image-preview">
            <h2>Preview</h2>
            <img src={previewUrl} alt="Preview input" />
          </section>
        )}

        {error && <div className="error">Error: {error}</div>}

        {result && (
          <section className="panel result-card">
            <div className="result-header">
              <h2>Hasil Prediksi</h2>
              <span className={isBurnout ? 'status-pill burnout' : 'status-pill healthy'}>
                {predictionText}
              </span>
            </div>

            <div className="result-grid">
              <div className="metric">
                <span className="metric-label">Confidence</span>
                <strong>{confidencePercent}</strong>
              </div>
              <div className="metric">
                <span className="metric-label">Face Detected</span>
                <strong>{result?.face_detected ? 'Ya' : 'Tidak'}</strong>
              </div>
            </div>

            <details>
              <summary>Detail JSON</summary>
              <pre>{JSON.stringify(result, null, 2)}</pre>
            </details>
          </section>
        )}
      </main>
    </div>
  )
}
