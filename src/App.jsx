import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { ContentProvider, useContent } from './data/ContentContext'
import Loader from './components/Loader'
import World from './world/World'

const Editor = lazy(() => import('./editor/Editor'))
const EDIT_HASH = '#edit-content'

function Site() {
  const { content: c, isDraft, reset } = useContent()
  const [ready, setReady] = useState(false)
  const [editing, setEditing] = useState(() => typeof location !== 'undefined' && location.hash === EDIT_HASH)
  const onReady = useCallback(() => setReady(true), [])

  useEffect(() => {
    const on = () => setEditing(location.hash === EDIT_HASH)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const closeEditor = useCallback(() => { history.replaceState(null, '', location.pathname + location.search); setEditing(false) }, [])

  return (
    <>
      <Loader ready={ready} />
      <main><World c={c} onReady={onReady} /></main>
      {editing && <Suspense fallback={null}><Editor onClose={closeEditor} /></Suspense>}
      {isDraft && !editing && (
        <div className="draft-bar" role="status">
          Showing your unsaved draft edits
          <button onClick={() => { location.hash = EDIT_HASH }}>Edit</button>
          <button onClick={reset}>Discard</button>
        </div>
      )}
    </>
  )
}

export default function App() {
  return <ContentProvider><Site /></ContentProvider>
}
