import React from 'react'
import Sidebar from '../components/Sidebar'
import { Navigate, Outlet } from 'react-router-dom'
import {useAuth} from "../context/AuthContext.jsx"
import Loading from '../components/Loading.jsx'

const Layout = () => {
  const {user, loading} = useAuth()

  if(loading) return <Loading/>
  if(!user) return <Navigate to="/login" />
  return (
    <div className='flex h-screen'>
      <Sidebar />
      <main className='flex-1 overflow-y-auto'>
        <div className='p-4'>
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default Layout