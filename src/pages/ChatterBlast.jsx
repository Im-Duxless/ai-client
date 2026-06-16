import { useEffect, useRef, useState } from 'react'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Loader from '../components/Loader.jsx'
import { getErrorMessage, hasToken, pollChatAnswer, sendChatMessage } from '../services/api.js'

export default function ChatterBlast() {
  const [message, setMessage] = useState('')
  const [conversationId, setConversationId] = useState('')
  const [targetAnswer, setTargetAnswer] = useState('')
  const [visibleAnswer, setVisibleAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [tokenExists, setTokenExists] = useState(hasToken())
  const timeoutRef = useRef(null)

  useEffect(() => {
    function updateTokenState() {
      setTokenExists(hasToken())
    }

    window.addEventListener('token-changed', updateTokenState)
    return () => window.removeEventListener('token-changed', updateTokenState)
  }, [])

  useEffect(() => {
    if (!conversationId || !loading) return undefined

    const interval = setInterval(async () => {
      try {
        const data = await pollChatAnswer(conversationId)
        setTargetAnswer(data.partialAnswer)

        if (data.done) {
          setLoading(false)
          clearInterval(interval)
        }
      } catch (err) {
        setError(getErrorMessage(err))
        setLoading(false)
        clearInterval(interval)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [conversationId, loading])

  useEffect(() => {
    if (visibleAnswer.length >= targetAnswer.length) return undefined

    const nextChar = targetAnswer[visibleAnswer.length]
    const randomDelay = 2 + Math.floor(Math.random() * 19)

    timeoutRef.current = setTimeout(() => {
      setVisibleAnswer((current) => current + nextChar)
    }, randomDelay)

    return () => clearTimeout(timeoutRef.current)
  }, [targetAnswer, visibleAnswer])

  async function handleSend() {
    try {
      setError('')
      setLoading(true)
      setTargetAnswer('')
      setVisibleAnswer('')

      const data = await sendChatMessage({ message, conversationId })
      setConversationId(data.conversationId)
      setTargetAnswer(data.response)
      setLoading(!data.isFinal)
      setMessage('')
    } catch (err) {
      setError(getErrorMessage(err))
      setLoading(false)
    }
  }

  function startNewConversation() {
    setConversationId('')
    setMessage('')
    setTargetAnswer('')
    setVisibleAnswer('')
    setLoading(false)
    setError('')
  }

  const disabled = !tokenExists || loading

  return (
    <section className="page-card">
      <h1>Service ChatterBlast</h1>
      <p className="muted">Чат-бот. Ответ выводится постепенно с эффектом печатной машинки.</p>

      <ErrorMessage message={error} onClose={() => setError('')} />

      <textarea
        value={message}
        disabled={disabled}
        onChange={(event) => setMessage(event.target.value)}
        placeholder={tokenExists ? 'Введите сообщение для чат-бота' : 'Сначала введите API token'}
      />

      <div className="actions">
        <button disabled={disabled || !message.trim()} onClick={handleSend}>Отправить</button>
        <button className="button-secondary" disabled={!tokenExists || loading || !message} onClick={() => setMessage('')}>
          Очистить ввод
        </button>
        <button className="button-secondary" disabled={loading} onClick={startNewConversation}>
          Новый разговор
        </button>
      </div>

      {conversationId && <p className="muted">Текущий разговор: {conversationId}</p>}
      {loading && <Loader text="Ожидание ответа" />}

      <div className="answer-box">
        {visibleAnswer || 'Ответ чат-бота появится здесь.'}
        {loading && <span className="cursor">|</span>}
      </div>
    </section>
  )
}
