import React, { useEffect, useState } from 'react'
import TextInput from '../components/TextInput.jsx'
import toast from 'react-hot-toast'
import api from '../api/axios.js'
import { useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const Chat = () => { 
    const [messageText, setMessageText] = useState("")
    const [messages, setMessages] = useState([])

    const { chatId } = useParams()
    const { user } = useAuth()

    const fetchChat = async (chatId) => {
      const response = await api.get(`/chat/${chatId}`)
      setMessages(response.data.messages)
    }

    if(chatId){
      useEffect(()=>{fetchChat(chatId)}, [])
    }

    // useEffect(()=>{
    //   setMessages([
    //     {role:"user", content: "What is the meaning of Life"},
    //     {role:"assistant", content: "The meaning of life is understood very little by the whole of humankind. Some philosophers opine that there is no meaning to life, just what we make of it."},
    //     {role:"user", content: "What is the meaning of Life"},
    //     {role:"assistant", content: "The meaning of life is understood very little by the whole of humankind. Some philosophers opine that there is no meaning to life, just what we make of it."},
    //     {role:"user", content: "What is the meaning of Life"},
    //     {role:"assistant", content: "The meaning of life is understood very little by the whole of humankind. Some philosophers opine that there is no meaning to life, just what we make of it."},
    //     {role:"user", content: "What is the meaning of Life"},
    //     {role:"assistant", content: "The meaning of life is understood very little by the whole of humankind. Some philosophers opine that there is no meaning to life, just what we make of it."},
    //     {role:"user", content: "What is the meaning of Life"},
    //     {role:"assistant", content: "The meaning of life is understood very little by the whole of humankind. Some philosophers opine that there is no meaning to life, just what we make of it."},
    //     {role:"user", content: "What is the meaning of Life"},
    //     {role:"assistant", content: "The meaning of life is understood very little by the whole of humankind. Some philosophers opine that there is no meaning to life, just what we make of it."}
    //   ])
    // }, [])

    const handleSubmit = async (message) => {
      const response = await api.post(`/chat/${chatId}`, {query: message})
      console.log(response.data.response)
      setMessages([...messages, {role: "user", content: message}, {role: "assistant", content: response.data.response}])
      console.log(messages.length)
    }

  return (
    <>
      <div className={`${
          messages.length !== 0 && "translate-y-70"}
          fixed inset-0 flex items-center justify-center transition-all duration-700 pointer-events-none`}>
          <div className='pointer-events-auto'>
            <TextInput width={700} onSubmit={(message)=>handleSubmit(message)}/>
          </div>
      </div>
      {messages && 
      <div className='flex flex-1 overflow-y-auto justify-center pb-60'>
      <div className='flex w-200 flex-col justify-start space-y-3'>
        {messages.map((msg, i) => {
          if(msg.role == "user"){
            return (
              <div key={i} className={` p-10 w-full flex justify-end`}>
                <div className='w-auto rounded-lg bg-slate-300 p-3'>
                {msg.content}
                </div>
              </div>
            )
          }

          return (
            <div key = {i} className='w-full p-10 flex justify-start'>
              <div className='w-full'>
                {msg.content}
              </div>
            </div>
          )
        })}
        
      </div>
      </div>}
    </>
  )
}

export default Chat