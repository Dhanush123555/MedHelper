import React from 'react'
import  { Toaster } from 'react-hot-toast'
import {Route, Routes, Navigate} from 'react-router-dom'

import Layout from './pages/Layout'
import Chat from './pages/Chat'
import Allchats from './pages/Allchats'
import Projects from './pages/Projects'
import Uploads from './pages/Uploads'
import Subscriptions from './pages/Subscriptions'

const App = () => {
  return (
    <>
      <Toaster />
      <Routes>
        <Route element={<Layout />}>
          <Route path='/chat' element={<Chat />}/>
          <Route path='/allchats' element={<Allchats />}/>
          <Route path='/projects' element={<Projects />}/>
          <Route path='/uploads/:projectid' element={<Uploads />}/>
          <Route path='/subscriptions/:projectid' element={<Subscriptions />}/>
        </Route>
        <Route path='*' element={<Navigate to="/chat" replace />} />
      </Routes>
    </>
  )
}

export default App
