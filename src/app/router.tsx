// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { BoardPage } from '../features/board/BoardPage'
import { BookPage } from '../features/book/BookPage'
import { CastPage } from '../features/cast/CastPage'
import { ClubPage } from '../features/club/ClubPage'
import { HomePage } from '../features/home/HomePage'
import { NewCasePage } from '../features/home/NewCasePage'
import { RecapPage } from '../features/recap/RecapPage'
import { SortPage } from '../features/sort/SortPage'
import { StyleguidePage } from '../features/styleguide/StyleguidePage'
import { TheoriesPage } from '../features/theories/TheoriesPage'
import { TimelineMomentPage } from '../features/timeline/TimelineMomentPage'
import { TimelinePage } from '../features/timeline/TimelinePage'
import { CaseLayout } from './CaseLayout'
import { NotFound } from './NotFound'

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/new', element: <NewCasePage /> },
  { path: '/styleguide', element: <StyleguidePage /> },
  {
    path: '/case/:caseId',
    element: <CaseLayout />,
    children: [
      { index: true, element: <Navigate to="board" replace /> },
      { path: 'book', element: <BookPage /> },
      { path: 'board', element: <BoardPage /> },
      { path: 'cast', element: <CastPage /> },
      { path: 'sort', element: <SortPage /> },
      { path: 'timeline', element: <TimelinePage /> },
      { path: 'timeline/at/:minute', element: <TimelineMomentPage /> },
      { path: 'theories', element: <TheoriesPage /> },
      { path: 'recap', element: <RecapPage /> },
      { path: 'club', element: <ClubPage /> },
    ],
  },
  { path: '*', element: <NotFound /> },
])
