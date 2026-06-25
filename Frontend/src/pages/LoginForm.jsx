import { CircleAlertIcon, EyeIcon, EyeOffIcon, Loader2Icon } from 'lucide-react'
import React from 'react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const LoginForm = () => {
    const [email, setEmail] = useState(null)
    const [password, setPassword] = useState(null)
    const [specialty, setSpecialty] = useState([])
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const { login } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        try {
            await login(email, password)
            navigate("/chat")
        } catch (error) {
            toast.error(error.response?.data?.error || error.message || "Login failed")
        } finally{
            setLoading(false)
        }
    }


    return (
        <div className='flex w-screen h-screen bg-gray-200/70 justify-center items-center'>
            <div className='flex flex-col justify-center flex-1 h-130 m-130 rounded-4xl bg-white border border-black/30 drop-shadow-2xl drop-shadow-amber-50'>
                <div className='flex w-full justify-center mb-6'>
                    <p className='text-2xl '>
                        Login to MedHelper
                    </p>
                </div>
                {error && (
                    <div className='mx-5 bg-rose-300/20 border border-rose-800/30 h-10 rounded-xl flex'>
                        <CircleAlertIcon size = {30} className='m-1 mr-3 text-rose-800/30'/>
                        <p className='my-1 text-md text-rose-800'>
                            {error}
                        </p>
                    </div>
                )}

                <form className='space-y-5 flex flex-col' onSubmit={handleSubmit}>
                    <div className='mx-10'>
                        <label className='block text-md text-slate-800 mb-2'>Email adress</label>
                        <input className="focus:outline-1 focus:outline-slate-400 rounded-sm w-full text-sm px-2 h-10 outline outline-slate-200" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} required placeholder="example@somecompany.com"/>
                    </div>
                    <div className='mx-10'>
                        <label className='block text-md text-slate-800 mb-2'>Password</label>
                        <div className='relative'>
                            <input className="focus:outline-1 focus:outline-slate-400 rounded-sm w-full text-sm px-2 h-10 outline outline-slate-200" type={showPassword ? "text" : "password"} value={password} onChange={(e)=>setPassword(e.target.value)} required placeholder='••••••••••••'/>
                            <button type="button" className='absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition-colors' onClick={()=>setShowPassword(!showPassword)}>
                                {showPassword? <EyeOffIcon size = {18}/> : <EyeIcon size={18}/>}
                            </button>
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className='px-3 mt-5 h-12 text-white mx-10 bg-linear-to-r from-slate-700
                     to-slate-400 rounded-md hover:from-slate-900 hover:to-slate-600 disabled:opacity-50 shadow-lg shadow-slate-400
                     transition-all duration-200 active:scale-[0.98] flex items-center justify-center'>
                        {loading && <Loader2Icon className='animate-spin h-4 w-4 mr-2'/>}
                        Sign in
                    </button>
                </form>
            </div>
        </div>
    )
}

export default LoginForm