export default function Loader({ text = 'Загрузка...', progress }) {
  return (
    <div className="loader-wrap">
      <div className="loader" />
      <span>{text}</span>
      {typeof progress === 'number' && <strong>{progress}%</strong>}
    </div>
  )
}
