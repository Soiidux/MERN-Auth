import React from 'react'
import { assets } from '../assets/assets.js'
import { useNavigate } from 'react-router-dom'
const Header = () => {
  const navigate = useNavigate();
  return (
    <div className = 'flex flex-col items-center justify-center h-screen gap-3'>
      <img src={assets.header_img} alt='headerImg' className='w-64 h-64 rounded-full'></img>
      <h1 className = 'flex items-center justify-center gap-2  text-2xl sm:text-4xl font-medium'>Hey Developer <img src={assets.hand_wave} alt='handWave' className='w-8 aspect-square'></img></h1>
      <h2 className = 'text-2xl sm:text-5xl font-semibold'>Welcome to MERN Auth</h2>
      <p className='sm:text-lg'>Please login/signup to continue</p>
      <button className = 'flex items-center justify-center border border-gray-500 rounded-full px-4 py-2 text-gray-800 hover:bg-gray-100 transition all'onClick={()=>navigate('/signup')} >Get Started<img src={assets.arrow_icon} alt="arrow" className=' w-4 h-4 ml-2'></img></button>
    </div>
  )
}

export default Header
