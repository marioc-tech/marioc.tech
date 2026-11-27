import { BrowserRouter, Route, Routes } from 'react-router'
import { Layout } from './components/Layout.tsx'
import { ScrollToTop } from './components/ScrollToTop.tsx'
import { BlogPage } from './pages/BlogPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { PortfolioPage } from './pages/PortfolioPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { PostPage } from './pages/PostPage.tsx'
import { UsesPage } from './pages/UsesPage.tsx'
import { WorkPage } from './pages/WorkPage.tsx'

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<PortfolioPage />} />
          <Route path="links" element={<HomePage />} />
          <Route path="work" element={<WorkPage />} />
          <Route path="blog" element={<BlogPage />} />
          <Route path="blog/:slug" element={<PostPage />} />
          <Route path="uses" element={<UsesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
