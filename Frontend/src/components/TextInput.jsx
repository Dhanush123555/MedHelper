import React, { useState } from 'react'

const TextInput = ({ width}) => {
  const [messageText, setMessageText] = useState("")

  return (
    <div style={{ width: `${width}px`}} className={`flex bg-white rounded-2xl border border-gray-200 h-25 backdrop-blur-md items-center drop-shadow drop-shadow-gray-100`}>
            <input onSubmit={console.log("What?")} type="text" placeholder="What do you want information on?" className=" p-5 outline-none text-black placeholder:text-gray-700/80 w-full"/>
    </div>
  )
}

export default TextInput