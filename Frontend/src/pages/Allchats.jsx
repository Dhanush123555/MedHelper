import React, { useState, useEffect } from 'react'
import { DeleteIcon, Search, X} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import api from "../api/axios.js"
import toast from 'react-hot-toast'

const Allchats = () => {

  const [SearchText, SetSearchText] = useState("")
  const [recentChats, setRecentChats] = useState([])
  const [Trigger, SetTrigger] = useState(0)

  const { userId }  = useAuth()
  const navigate = useNavigate()

  const fetchAllChats = async () => {
    const response = await api.get("/allchats")
    console.log("reached here")
    setRecentChats(response.data.chats)
  }

  useEffect(()=>{fetchAllChats()}, [Trigger])

  const handleDelete = async (chatId) => {
    try {
      const response = await api.delete(`/chat/${chatId}`)
      SetTrigger(prev => prev+1)
    } catch (error) {
      toast.error("Failed to delete message")
    }
  }
  // useEffect(()=>setRecentChats([
  //   {title: "Tailwind classes and flexboxes", chatID: 287308},
  //   {title: "Something Else", chatID: 91370},
  //   {title: "Some other thing else", chatID: 179077},
  //   {title: "Tailwind classes and flexboxes", chatID: 287308},
  //   {title: "Something Else", chatID: 91370},
  //   {title: "Some other thing else", chatID: 179077},
  //   {title: "Tailwind classes and flexboxes", chatID: 287308},
  //   {title: "Something Else", chatID: 91370},
  //   {title: "Some other thing else", chatID: 179077},
  //   {title: "Tailwind classes and flexboxes", chatID: 287308},
  //   {title: "Something Else", chatID: 91370},
  //   {title: "Some other thing else", chatID: 179077},
  //   {title: "Tailwind classes and flexboxes", chatID: 287308},
  //   {title: "Something Else", chatID: 91370},
  //   {title: "Some other thing else", chatID: 179077},
  //   {title: "Tailwind classes and flexboxes", chatID: 287308},
  //   {title: "Something Else", chatID: 91370},
  //   {title: "Some other thing else", chatID: 179077},
  // ]),[])

  return (
    <div className='flex flex-1 justify-center h-screen'>
    <div className='w-200 flex flex-col h-full'>
        {/*Heading*/}
      <div className='flex justify-between mt-13'>
        <span className='text-2xl'>
          Chats
        </span>

        <button className='bg-black text-white text-sm py px-3 rounded-lg' onClick={()=>navigate("/chat", {replace: true})}>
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
      {recentChats.length !== 0 ? 
      <div className='flex flex-1 overflow-y-auto flex-col mt-5'>
        {recentChats.map((chat)=>{

            return(
              <div className='flex  h-12 w-full'>
              <Link className='flex flex-1 items-center justify-between p-4 border-b border-gray-500/10
               hover:bg-gray-500/10 hover:rounded-lg' to={`/chat/${chat.chatId} `}>
                <p>{chat.title}</p>
                <button onClick={(e) => {e.preventDefault();e.stopPropagation();handleDelete(chat.chatId)}} className="hover:bg-gray-400/10 rounded-md p-2">
                  <X size={20}/>
                </button>
              </Link>
              </div>
            )
        })}
      </div>
      :
      <div className='flex-1 flex items-center justify-center text-md text-black '>
        <p>No Chats. Click New Chat to start a conversation.</p>
      </div>}
    </div>
    </div>
  )
}

export default Allchats