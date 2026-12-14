import { FAQ_ITEMS } from '../content/faq'

export function FaqPage() {
  return (
    <div className="page">
      <h1>FAQ</h1>
      {FAQ_ITEMS.map((item) => (
        <section className="card" key={item.question}>
          <h2>{item.question}</h2>
          <p>{item.answer}</p>
        </section>
      ))}
    </div>
  )
}
