import { Route, Routes } from 'react-router-dom'
import ErrorPage from './components/ErrorPage.jsx'
import Layout from './components/Layout.jsx'
import Article from './pages/Article.jsx'
import Contact from './pages/Contact.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import News from './pages/News.jsx'
import Services from './pages/Services.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="news" element={<News />} />
        <Route path="news/:slug" element={<Article />} />
        <Route path="services" element={<Services />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="*" element={<ErrorPage code={404} />} />
      </Route>
    </Routes>
  )
}
