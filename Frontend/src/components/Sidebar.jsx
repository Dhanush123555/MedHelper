import React, { useEffect, useState } from 'react'
import {ArrowLeft, Columns2Icon, Layers, LogOutIcon, Search, SquarePenIcon} from 'lucide-react'
import  { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import api from "../api/axios.js"

const Sidebar = () => {
  const[SidebarButton, SetSidebarButton] = useState("chat")
  const[SidebarOpen, SetSidebarOpen] = useState(false)
  const [Username, SetUsername] = useState("")
  const [Recents, SetRecents] = useState([])


  const { pathname } = useLocation()

  useEffect(()=>{
    SetSidebarOpen(false)
  }, [pathname])


  const navItems = [
    { icon: SquarePenIcon, label: "New Chat", href: "/chat"},
    // { icon: Layers, label: "New Project", href: ""},
    { icon: Search, label: "Search Chats", href: "/allchats"},
  ]

  const { logout } = useAuth()

  const fetchAllChats = async () => {
    const response = await api.get("/allchats")
    SetRecents(response.data.chats)
  }

  useEffect(()=>{fetchAllChats()}, [pathname])

  return (
    <div className={`relative h-screen bg-white border-gray-200/40 
        transition-all duration-300 flex flex-col border-r justify-between
        ${SidebarOpen ? "w-64" : "w-13"}`}>
      <div >

          {/* Toggle Button */}
          <button onClick={()=>SetSidebarOpen(!SidebarOpen)} 
            className={`absolute transition-all duration-300 rounded-lg mt-2 p-2.5 hover:bg-gray-500/10 ${SidebarOpen ? "right-2" : "right-1"}`}>
              {SidebarOpen ? <ArrowLeft size={21} /> : <Columns2Icon size={21} />}
          </button>
          
          {/* Nav Items */}
          <nav className="flex flex-col gap-1 mt-14">
          {navItems.map((item) => {

            const isActive = pathname.startsWith(item.href)

            return (
              <Link key={navItems.label} to={item.href} 
                className={`flex items-center rounded-lg ml-1.5 gap-3 px-3 py-2 mr-0.5
                hover:bg-gray-500/10 cursor-pointer ${SidebarOpen && "mr-3"}`}>
                <span>
                  <item.icon size={20}/>
                </span>
                
                {/* Text fades in when open */}

                <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${SidebarOpen ? "opacity-100 w-auto" : "opacity-0 w-0"}`}>
                  {item.label}
                </span>
              </Link>
            
          )})}
          </nav>

          {/* Recents header */}
          <div className={`whitespace-nowrap  text-gray-600/40 hover:text-gray-700 ml-5.5 tracking-widest
            mt-2 overflow-hidden transition-all duration-300 cursor-pointer
            ${SidebarOpen ? "opacity-100 w-auto" : "opacity-0 w-0"}`}>
                  <p>Recents</p>
          </div>

          {/*Recent Chats */}
          <div className={`whitespace-nowrap  hover:text-gray-600/70 text-gray-700 ml-2
            mt-2 overflow-hidden transition-all duration-300 cursor-pointer
            ${SidebarOpen ? "opacity-100 w-auto" : "opacity-0 w-0"}`}>
            {Recents.map((chat) => {
              return(
                <Link key ={chat.chatId} to={`/chat/${chat.chatId}`} className={`flex items-center rounded-lg ml-1.5 gap-3 px-3 py-2 mr-0.5
                  hover:bg-gray-500/10 cursor-pointer ${SidebarOpen && "mr-3"}`}>
                  {chat.title}
                </Link>
              )
            })}
          </div>
          
      </div>
      <button onClick={()=>logout()} 
                className={`flex items-center rounded-lg ml-1.5 gap-3 px-3 py-2 mr-0.5
                hover:bg-gray-500/10 cursor-pointer ${SidebarOpen && "mr-3"} mb-3`}>
                <span>
                  <LogOutIcon size={20}/>
                </span>
                
                {/* Text fades in when open */}

              <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${SidebarOpen ? "opacity-100 w-auto" : "opacity-0 w-0"}`}>
                  Log Out
              </span>
      </button>
    </div>
  )
}

export default Sidebar