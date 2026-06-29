import React, { useEffect, useState } from 'react'
import TextInput from '../components/TextInput.jsx'
import toast from 'react-hot-toast'
import api from '../api/axios.js'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const Chat = () => { 
  const [messageText, setMessageText] = useState("")
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  let { chatId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const fetchChat = async (chatId) => {
    try {
      const response = await api.get(`/chat/${chatId}`)
      setMessages(response.data.messages)
    } catch (err) {
      toast.error("Failed to load chat")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (chatId) {
      fetchChat(chatId)
    }
    else{
      setMessages([])
    }
  }, [chatId])


  const parseSources = (content) => {
    const sourceListMatch = content.match(/Sources:\s*([\s\S]*)$/)
    if (!sourceListMatch) return { body: content, sources: [] }

    const body = content.slice(0, sourceListMatch.index).trim()
    const sourceListText = sourceListMatch[1]

    // Matches: [Source 7] (pmid: 42340793, title: Some Title.)
    const sourceRegex = /\[Source (\d+)\]\s*\(pmid:\s*(\d+),\s*title:\s*([^)]+)\)/g
    const sources = []
    let match
    while ((match = sourceRegex.exec(sourceListText)) !== null) {
      sources.push({
        index: match[1],
        pmid: match[2],
        title: match[3].trim(),
      })
    }
    return { body, sources }
  }

  const linkifyInlineSources = (body, sources) => {
    return body.replace(/\[Source (\d+)\]/g, (fullMatch, num) => {
      const src = sources.find(s => s.index === num)
      if (!src) return fullMatch
      return `[[${num}]](https://pubmed.ncbi.nlm.nih.gov/${src.pmid})`
    })
  }

  const handleSubmit = async (message) => {
    setMessages(prev => [...prev, {role: "user", content: message}])

    if (!chatId) {
      try {
        const response = await api.post("/chat/new", {query: message})
        navigate(`/chat/${response.data.chatId}`, {replace: true})
      } catch (err) {
        toast.error("Failed to start chat")
      }
    return
    }

    try {
      const response = await api.post(`/chat/${chatId}`, {query: message})
      setMessages(prev => [...prev, {role: "assistant", content: response.data.response}])
    } catch (err) {
      toast.error("Failed to get a response")
    }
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
      {messages.map((msg, i) => {
  if (msg.role === "user") {
    return (
      <div key={i} className='p-10 w-full flex justify-end'>
        <div className='w-auto rounded-lg bg-slate-300 p-3'>{msg.content}</div>
      </div>
    )
  }

  const { body, sources } = parseSources(msg.content)
  const linkedBody = linkifyInlineSources(body, sources)

  // dedupe by pmid for the reference list
  const uniqueSources = new Map()

 
  for (const source of sources) {
  if (uniqueSources.has(source.pmid)) {
    const rec = uniqueSources.get(source.pmid)
    uniqueSources.set(source.pmid, [source, [...rec[1], source.index]])
  } else {
    uniqueSources.set(source.pmid, [source, [source.index]])
  }
}


  return (
    <div key={i} className='w-full p-10 flex justify-start'>
      <div className='w-full'>
        <div className='prose prose-slate max-w-none'>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {linkedBody}
          </ReactMarkdown>
        </div>

        {uniqueSources.size > 0 && (
          <div className='mt-4 border-t pt-3 text-sm text-slate-600'>
            <p className='font-medium mb-1'>Sources</p>
            <ol className='list-decimal list-inside space-y-1'>
              {[...uniqueSources.entries()].map(([pmid, src]) => (
                <li key={pmid}>
                  <a href={`https://pubmed.ncbi.nlm.nih.gov/${src.pmid}`}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-blue-600 hover:underline'
                  >
                    {src[0].title + " [" + src[1].join("] [") + "]"}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  )
})}
  <div className='h-60 w-full'/>
</>)}

export default Chat