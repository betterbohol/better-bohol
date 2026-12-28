import PageTitle from '../components/PageTitle.jsx'
import TopicList from '../components/TopicList.jsx'
import { transparencyGroups } from '../data/transparency.js'

export default function Transparency() {
  return (
    <>
      <PageTitle intro="Where to find public records and raise a concern.">Transparency</PageTitle>
      <TopicList groups={transparencyGroups} />
    </>
  )
}
