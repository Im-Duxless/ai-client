import { useEffect, useState } from 'react'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Loader from '../components/Loader.jsx'
import {
  getErrorMessage,
  hasToken,
  pollImageGeneration,
  startImageAction,
  startImageGeneration,
} from '../services/api.js'

export default function DreamWeaver() {
  const [prompt, setPrompt] = useState('')
  const [jobId, setJobId] = useState('')
  const [resourceId, setResourceId] = useState('')
  const [image, setImage] = useState('')
  const [progress, setProgress] = useState(0)
  const [loading, setLoading] = useState(false)
  const [operationName, setOperationName] = useState('')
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
    if (!jobId || !loading) return undefined

    const interval = setInterval(async () => {
      try {
        const data = await pollImageGeneration(jobId)
        setProgress(data.progress)

        if (data.finalImage || data.previewImage) {
          setImage(data.finalImage || data.previewImage)
        }

        if (data.resourceId) {
          setResourceId(data.resourceId)
        }

        if (data.done) {
          setLoading(false)
          clearInterval(interval)
        }
      } catch (err) {
        setError(getErrorMessage(err))
        setLoading(false)
        clearInterval(interval)
      }
    }, 2000)

    return () => clearInterval(interval)
  }, [jobId, loading])

  async function handleGenerate() {
    try {
      setError('')
      setLoading(true)
      setOperationName('Генерация изображения')
      setProgress(0)
      setImage('')
      setResourceId('')
      const data = await startImageGeneration(prompt)
      setJobId(data.jobId)
    } catch (err) {
      setError(getErrorMessage(err))
      setLoading(false)
    }
  }

  async function handleImageAction(action, label) {
    try {
      setError('')
      setLoading(true)
      setOperationName(label)
      setProgress(0)
      const data = await startImageAction(resourceId, action)
      setJobId(data.jobId)
    } catch (err) {
      setError(getErrorMessage(err))
      setLoading(false)
    }
  }

  const disabled = !tokenExists || loading

  return (
    <section className="page-card">
      <h1>Service DreamWeaver</h1>
      <p className="muted">Генератор изображений. Показывает прогресс, preview и финальную картинку.</p>

      <ErrorMessage message={error} onClose={() => setError('')} />

      <textarea
        value={prompt}
        disabled={disabled}
        onChange={(event) => setPrompt(event.target.value)}
        placeholder={tokenExists ? 'Опишите изображение' : 'Сначала введите API token'}
      />

      <div className="actions">
        <button disabled={disabled || !prompt.trim()} onClick={handleGenerate}>Создать изображение</button>
        <button className="button-secondary" disabled={!tokenExists || loading || !prompt} onClick={() => setPrompt('')}>Очистить ввод</button>
        <button className="button-secondary" disabled={disabled || !resourceId} onClick={() => handleImageAction('upscale', 'Улучшение качества')}>
          Качественное изображение x2
        </button>
        <button className="button-secondary" disabled={disabled || !resourceId} onClick={() => handleImageAction('zoomIn', 'Увеличение изображения')}>
          Увеличить через API
        </button>
        <button className="button-secondary" disabled={disabled || !resourceId} onClick={() => handleImageAction('zoomOut', 'Уменьшение изображения')}>
          Уменьшить через API
        </button>
        {image && !loading && (
          <a className="download-button" href={image} download="dreamweaver-image.png">Сохранить изображение</a>
        )}
      </div>

      {loading && <Loader text={operationName || 'Генерация изображения'} progress={progress} />}
      {resourceId && <p className="muted">Resource ID: {resourceId}</p>}

      <div className="image-stage">
        {image ? (
          <img
            key={image}
            className="generated-image fade-in"
            src={image}
            alt="Generated result"
          />
        ) : (
          <div className="empty-result">Сгенерированное изображение появится здесь.</div>
        )}
      </div>
    </section>
  )
}
