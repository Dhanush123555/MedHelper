import React from 'react'
import  { Toaster } from 'react-hot-toast'
import {Route, Routes, Navigate} from 'react-router-dom'

import Layout from './pages/Layout.jsx'
import Chat from './pages/Chat.jsx'
import Allchats from './pages/Allchats.jsx'
import LoginForm from './pages/LoginForm.jsx'

const App = () => {
  return (
    <>
      <Toaster />
      <Routes>
        <Route path = '/login' element={<LoginForm/>}/>
        <Route element={<Layout />}>
          <Route path='/chat/:chatId?' element={<Chat />}/>
          <Route path='/allchats' element={<Allchats />}/>
        </Route>
        <Route path='*' element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  )
}

export default App
