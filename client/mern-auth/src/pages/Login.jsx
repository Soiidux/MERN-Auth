import React, { useEffect } from 'react'
import { useState, useContext } from 'react'
import { assets } from '../assets/assets.js'
import { AppContext } from '../context/AppContext.jsx'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
const Login = () => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const navigate = useNavigate();
  const { setIsLoggedIn } = useContext(AppContext);
  const [mode,setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    try {
      axios.defaults.withCredentials = true;
      const response = await axios.post(`${backendUrl}/api/auth/users/login`, {
        email,
        password,
      })
      if(response.status === 200){
        setIsLoggedIn(true);
        navigate('/');
      }
    } catch (error) {
      console.error('Login error:', error.response?.data);
      if(error.response?.status === 401){
        toast.error('Invalid username or password');
      }
      else if(error.response?.status === 403){
        setMode('resend');
        toast.error(error.response?.data?.message);
      }
      else{
        toast.error('Some error occured while logging in, please try again laters.');
      }
    }
  }
  // useEffect(() => {
  //   setMode('resend');
  // },[])
  return (
    <div className='flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 to-purple-400'>
      <img onClick={() => navigate('/')} src={assets.logo} alt='Logo' className='absolute sm:top-6 sm:left-24 sm:w-32 top-5 left-4 w-28 cursor-pointer' ></img>

      <div className='flex flex-col items-center justify-center gap-5 bg-slate-900 rounded-lg shadow-lg w-full m-5 p-5 sm:p-10 sm:w-100'>
        <h1 className='text-white text-2xl sm:text-4xl font-semibold'>{mode === 'login' ? 'Sign In' : 'Account not verified'}</h1>
        <p className='text-indigo-300 text-sm sm:text-base'>{mode === 'login' ? 'Please login to continue' : 'Please verify your account to continue'}</p>
        <form onSubmit={onSubmitHandler}>
          <div className='flex flex-col gap-5'>
            <div className='flex items-center justify-center w-full bg-[#333A5C] px-4 py-2 gap-3 rounded-full'>
              <img src = {assets.mail_icon} alt='mailIcon'></img>
              <input type='email' placeholder='Email' value = {email} required name='email' className='bg-transparent outline-none text-white placeholder:text-white' disabled={mode === 'resend'} readOnly={mode === 'resend'} onChange={(e) => setEmail(e.target.value)}></input>  
            </div>
            <div className='flex items-center justify-center w-full bg-[#333A5C] px-4 py-2 gap-3 rounded-full'>
              <img src = {assets.lock_icon} alt='lockIcon'></img>
              <input type='password' placeholder='Password' value={password} required name='password' className='bg-transparent outline-none text-white placeholder:text-white' disabled={mode === 'resend'} readOnly={mode === 'resend'} onChange={((e)=>setPassword(e.target.value))}></input>  
            </div>
            <button type='submit' className='w-full bg-gradient-to-r from-indigo-500 to-indigo-900 text-white px-4 py-2 rounded-full cursor-pointer'>{mode === 'login' ? 'Login' : 'Resend Verification Email' }</button> 
          </div>
          
        </form>
        <p className='text-gray-400 text-sm  mb-2'>Don't have an account?{' '} 
          <span onClick={() => navigate('/signup')} className='text-blue-400 cursor-pointer underline'>Sign Up</span>
        </p>
        
      </div>
    </div>
  )
}

export default Login
