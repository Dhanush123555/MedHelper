import React, { useState } from 'react'
import { Search, X } from 'lucide-react'

const Allchats = () => {

  const [SearchText, SetSearchText] = useState("")


  return (
    <div className='flex flex-1 justify-center'>
    <div className='w-200'>
        {/*Heading*/}
      <div className='flex justify-between mt-13'>
        <span className='text-2xl'>
          Chats
        </span>

        <button className='bg-black text-white text-sm py px-3 rounded-lg'>
            New Chat
        </button>
      </div>

      {/* Search Bar */}
      <div className='relative flex mt-5 h-10 rounded-lg border hover:border-2 border-gray-200 items-center focus-within:border-blue-500 shadow-md'>
        <Search size={16} className='mt-0.5 mx-4 text-gray-700/80'/>

        <input type="text" placeholder="Search Chat..." value={SearchText} onChange={(e)=>{SetSearchText(e.target.value)}} 
          className='outline-none text-black placeholder:text-gray-700/80 w-full '/>

        {SearchText && <button onClick={()=>SetSearchText("")} className='absolute right-2 rounded-md hover:bg-gray-400/50 p-1'>
          <X size={16}/>
        </button>}
      </div>

      {/* Chat Rows */}
      
    </div>
    </div>
  )
}

export default Allchats