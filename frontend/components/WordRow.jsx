import "../css/style.css"

function WordRow({word, reading, meaning}) {
  return (
    <>
      <tr>
        <td>{word}</td>
        <td>{reading}</td>
        <td>{meaning}</td>
      </tr>
    </>
  )
}

export default WordRow