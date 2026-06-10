import React, { useEffect, useState } from 'react'
import {Columns2Icon} from 'lucide-react'
import  { useLocation } from 'react-router-dom'

const Sidebar = () => {
  const[SidebarButton, SetSidebarButton] = useState("chat")
  const[SidebarOpen, SetSidebarOpen] = useState(false)
  const [Username, SetUsername] = useState("")


  const { pathname } = useLocation()

useEffect(()=>{
  SetSidebarButton(pathname.slice(1))
}, [pathname])


  const SidebarOpenMenu = (
    <>
      <div className='h-screen bg-white border-r border-gray-200/40'>
        
      </div>
    </>
  )
  return (
    <div className='flex'>

      <div className='w-12 h-screen bg-gray-200/40 flex flex-row justify-center items-start'>
        <button onClick={()=>SetSidebarOpen(!SidebarOpen)} 
          className='rounded-lg mt-4 p-1 hover:bg-gray-500/20'>
            <Columns2Icon size={20} />
        </button>
      </div>


      <aside className={`
        overflow-x-hidden transition-all duration-300
       ${(SidebarButton === "chat" && SidebarOpen )? "w-52" : "w-0"}`}>
          {SidebarOpenMenu}
      </aside>

    </div>
  )
}

export default Sidebar