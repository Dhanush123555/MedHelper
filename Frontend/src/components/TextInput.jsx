import React, { useState } from 'react'

const TextInput = ({ width, onSubmit}) => {
  const [messageText, setMessageText] = useState("")

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(messageText)
    setMessageText("")
  }

  return (
    <div style={{ width: `${width}px`}} className={`flex bg-white rounded-2xl border border-gray-400 h-25 backdrop-blur-md items-center drop-shadow-lg drop-shadow-gray-200`}>
      <form onSubmit={handleSubmit} className='w-full'>
        <input type="text" value={messageText} onChange={(e)=>setMessageText(e.target.value)} placeholder="What do you want information on?" className=" p-5 outline-none text-black placeholder:text-gray-700/80 w-full"/>
      </form>
    </div>
  )
}

export default TextInput