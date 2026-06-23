import React, { useEffect, useState } from 'react'
import {ArrowLeft, Columns2Icon, Layers, Search, SquarePenIcon} from 'lucide-react'
import  { Link, useLocation } from 'react-router-dom'

const Sidebar = () => {
  const[SidebarButton, SetSidebarButton] = useState("chat")
  const[SidebarOpen, SetSidebarOpen] = useState(false)
  const [Username, SetUsername] = useState("")


  const { pathname } = useLocation()

  useEffect(()=>{
    SetSidebarOpen(false)
  }, [pathname])


  const navItems = [
    { icon: SquarePenIcon, label: "New Chat", href: ""},
    { icon: Layers, label: "New Project", href: ""},
    { icon: Search, label: "Search Chats", href: "/allchats"},
  ]


  return (
    <div className={`relative h-screen bg-white border-gray-200/40 
       transition-all duration-300 flex flex-col border-r
      ${SidebarOpen ? "w-64" : "w-13"}`}>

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
        <div className={`whitespace-nowrap text-gray-600/40 hover:text-gray-700 ml-5.5 tracking-widest 
          mt-2 overflow-hidden transition-all duration-300 cursor-pointer 
           ${SidebarOpen ? "opacity-100 w-auto" : "opacity-0 w-0"}`}>
                <p>Recents</p>
        </div>

        {/*Recent Chats */}
        
    </div>
  )
}

export default Sidebar