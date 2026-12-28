import PageTitle from '../components/PageTitle.jsx'
import TopicList from '../components/TopicList.jsx'
import { travelGroups } from '../data/travel.js'

export default function Travel() {
  return (
    <>
      <PageTitle intro="Places to see and how to get to Bohol.">Travel</PageTitle>
      <TopicList groups={travelGroups} />
    </>
  )
}
