import { useEffect, useState } from 'react'
import { getToken, saveToken, removeToken } from '../services/api.js'

export default function TokenBox() {
  const [token, setToken] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const current = getToken()
    setToken(current)
    setSaved(Boolean(current))
  }, [])

  function handleSave() {
    saveToken(token.trim())
    setSaved(Boolean(token.trim()))
    window.dispatchEvent(new Event('token-changed'))
  }

  function handleClear() {
    removeToken()
    setToken('')
    setSaved(false)
    window.dispatchEvent(new Event('token-changed'))
  }

  return (
    <section className="token-card">
      <div>
        <h2>API Token</h2>
        <p>
          Введите API token из админки сервера. Он сохраняется в браузере через localStorage и отправляется в заголовке X-API-TOKEN при каждом запросе.
        </p>
      </div>

      <div className="token-row">
        <input
          type="password"
          placeholder="Введите API token"
          value={token}
          onChange={(event) => setToken(event.target.value)}
        />
        <button onClick={handleSave}>Сохранить</button>
        <button className="button-secondary" onClick={handleClear}>Удалить</button>
      </div>

      <div className={saved ? 'status status-ok' : 'status'}>
        {saved ? 'Токен сохранен. Сервисы доступны.' : 'Токен не введен. Поля сервисов отключены.'}
      </div>
    </section>
  )
}
