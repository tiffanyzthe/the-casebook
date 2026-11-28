// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Routes. Each screen is its own chunk, so the front page opens without loading the board.
import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { CaseLayout } from './CaseLayout'
import { Loading } from './Loading'
import { NotFound } from './NotFound'

function page<T extends Record<string, ComponentType>>(
  load: () => Promise<T>,
  name: keyof T,
): LazyExoticComponent<ComponentType> {
  return lazy(() => load().then((m) => ({ default: m[name] as ComponentType })))
}

const HomePage = page(() => import('../features/home/HomePage'), 'HomePage')
const NewCasePage = page(() => import('../features/home/NewCasePage'), 'NewCasePage')
const StyleguidePage = page(() => import('../features/styleguide/StyleguidePage'), 'StyleguidePage')
const RecapPage = page(() => import('../features/recap/RecapPage'), 'RecapPage')
const BookPage = page(() => import('../features/book/BookPage'), 'BookPage')
const BoardPage = page(() => import('../features/board/BoardPage'), 'BoardPage')
const CastPage = page(() => import('../features/cast/CastPage'), 'CastPage')
const SortPage = page(() => import('../features/sort/SortPage'), 'SortPage')
const TimelinePage = page(() => import('../features/timeline/TimelinePage'), 'TimelinePage')
const TimelineMomentPage = page(
  () => import('../features/timeline/TimelineMomentPage'),
  'TimelineMomentPage',
)
const TheoriesPage = page(() => import('../features/theories/TheoriesPage'), 'TheoriesPage')
const ClubPage = page(() => import('../features/club/ClubPage'), 'ClubPage')

const s = (El: LazyExoticComponent<ComponentType>) => (
  <Suspense fallback={<Loading />}>
    <El />
  </Suspense>
)

export const router = createBrowserRouter([
  { path: '/', element: s(HomePage) },
  { path: '/new', element: s(NewCasePage) },
  { path: '/styleguide', element: s(StyleguidePage) },
  // The recap is a full-page spread (frame 03), so it sits outside the case shell.
  { path: '/case/:caseId/recap', element: s(RecapPage) },
  {
    path: '/case/:caseId',
    element: <CaseLayout />,
    children: [
      { index: true, element: <Navigate to="board" replace /> },
      { path: 'book', element: s(BookPage) },
      { path: 'board', element: s(BoardPage) },
      { path: 'cast', element: s(CastPage) },
      { path: 'sort', element: s(SortPage) },
      { path: 'timeline', element: s(TimelinePage) },
      { path: 'timeline/at/:minute', element: s(TimelineMomentPage) },
      { path: 'theories', element: s(TheoriesPage) },
      { path: 'club', element: s(ClubPage) },
    ],
  },
  { path: '*', element: <NotFound /> },
])
