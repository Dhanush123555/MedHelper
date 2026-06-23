import React, { useState } from 'react'
import {textInput} from '../components/textInput.jsx'

const newChat = () => {
    const [messageText, setMessageText] = useState("")

  return (
    <div className="flex flex-1 items-center justify-center">
        <textInput width="300"/>
    </div>
  )
}

export default newChat