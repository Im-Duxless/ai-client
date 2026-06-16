import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Loader from '../components/Loader.jsx'
import { getErrorMessage, getServices } from '../services/api.js'

export default function Home() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadServices() {
      try {
        setError('')
        setLoading(true)
        const data = await getServices()
        setServices(data)
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    }

    loadServices()
  }, [])

  return (
    <section className="page-card">
      <h1>Home</h1>
      <p className="muted">
        Список доступных AI сервисов. Сервисы отсортированы по алфавиту.
      </p>

      <ErrorMessage message={error} onClose={() => setError('')} />
      {loading && <Loader text="Загрузка сервисов" />}

      <div className="service-grid">
        {services.map((service) => (
          <Link className="service-card" key={service.name} to={service.path}>
            <h2>{service.name}</h2>
            <p>{service.description}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
