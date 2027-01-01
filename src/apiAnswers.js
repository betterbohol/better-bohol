// Answers of the API, kept until the page is reloaded, so Back shows them at once and returns to
// the same place. Many people share a computer: what one person was told is never shown to the next.
const answers = new Map()

// person: the account that asked, or empty when nobody was signed in. Those answers are public.
export const mayShow = (answer, person) => !answer.person || answer.person === person

export const answerFor = (url, person) => {
  const answer = answers.get(url)
  return answer && mayShow(answer, person) ? answer : undefined
}

export const keepAnswer = answer => answers.set(answer.url, answer)

export const dropAnswer = url => answers.delete(url)

// Called when somebody signs in or out.
export function forgetOthers(person) {
  for (const [url, answer] of answers) if (!mayShow(answer, person)) answers.delete(url)
}
