// A table with a bar for each row. rows is a list of { name, value, text, note }.
export default function Bars({ caption, heads, rows }) {
  const most = Math.max(...rows.map(row => row.value))
  return (
    <table className="bars">
      <caption>{caption}</caption>
      <thead className="visually-hidden">
        <tr><th scope="col">{heads[0]}</th><td /><th scope="col">{heads[1]}</th></tr>
      </thead>
      <tbody>
        {rows.map(row => (
          <tr key={row.name}>
            <th scope="row">{row.name}</th>
            <td><div className="bar" style={{ width: `${row.value / most * 100}%` }} /></td>
            <td>{row.text}{row.note && <small> {row.note}</small>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
