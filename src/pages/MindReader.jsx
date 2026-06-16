import { useEffect, useState } from 'react'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Loader from '../components/Loader.jsx'
import { getErrorMessage, hasToken, recognizeObjects } from '../services/api.js'

export default function MindReader() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 })
  const [objects, setObjects] = useState([])
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [tokenExists, setTokenExists] = useState(hasToken())

  useEffect(() => {
    function updateTokenState() {
      setTokenExists(hasToken())
    }

    window.addEventListener('token-changed', updateTokenState)
    return () => window.removeEventListener('token-changed', updateTokenState)
  }, [])

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  function handleFileChange(event) {
    const selectedFile = event.target.files[0]
    setFile(selectedFile)
    setObjects([])
    setCount(0)
    setImageSize({ width: 0, height: 0 })
    setError('')

    if (preview) URL.revokeObjectURL(preview)
    setPreview(selectedFile ? URL.createObjectURL(selectedFile) : '')
  }

  async function handleUpload() {
    try {
      setError('')
      setLoading(true)
      const data = await recognizeObjects(file)
      setObjects(data.objects)
      setCount(data.count)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  function getBoxStyle(object) {
    const box = object.boundingBox || {}
    const x = Number(box.x || 0)
    const y = Number(box.y || 0)
    const width = Number(box.width || 0)
    const height = Number(box.height || 0)

    if (imageSize.width > 0 && imageSize.height > 0) {
      return {
        left: `${(x / imageSize.width) * 100}%`,
        top: `${(y / imageSize.height) * 100}%`,
        width: `${(width / imageSize.width) * 100}%`,
        height: `${(height / imageSize.height) * 100}%`,
      }
    }

    return {
      left: `${x}%`,
      top: `${y}%`,
      width: `${width}%`,
      height: `${height}%`,
    }
  }

  const disabled = !tokenExists || loading

  return (
    <section className="page-card">
      <h1>Service MindReader</h1>
      <p className="muted">Распознавание объектов на изображении с отображением красных рамок.</p>

      <ErrorMessage message={error} onClose={() => setError('')} />

      <div className="file-row">
        <input type="file" accept="image/*" disabled={disabled} onChange={handleFileChange} />
        <button disabled={disabled || !file} onClick={handleUpload}>Загрузить изображение</button>
      </div>

      {loading && <Loader text="Загрузка и распознавание объектов" />}
      {count > 0 && <div className="success-box">Распознано объектов: {count}</div>}

      <div className="recognition-stage">
        {preview ? (
          <div className="image-wrapper">
            <img
              src={preview}
              alt="Uploaded preview"
              onLoad={(event) => {
                setImageSize({
                  width: event.currentTarget.naturalWidth,
                  height: event.currentTarget.naturalHeight,
                })
              }}
            />
            {objects.map((object, index) => (
              <div
                key={`${object.name}-${index}`}
                className="object-box"
                style={getBoxStyle(object)}
              >
                <span>{object.name}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-result">Загрузите изображение, чтобы увидеть результат.</div>
        )}
      </div>
    </section>
  )
}
