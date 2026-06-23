import React, { useState } from 'react'
import TextInput from '../components/TextInput.jsx'

const newChat = () => {
    const [messageText, setMessageText] = useState("")

  return (
    <div className="flex flex-1 h-screen items-center justify-center">
        <TextInput width={700}/>
    </div>
  )
}

export default newChat