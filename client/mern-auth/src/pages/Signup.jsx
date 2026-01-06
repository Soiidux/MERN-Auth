import React, { useContext } from 'react';
import axios from 'axios';
import { useState } from 'react';
import { assets } from '../assets/assets.js';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';
import { toast } from 'react-toastify';

const SignUp = () => {
  const navigate = useNavigate();
  const { backendUrl, setIsLoggedIn } = useContext(AppContext);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    try {
      axios.defaults.withCredentials = true;
      const response = await axios.post(`${backendUrl}/api/auth/users/register`, {
        name,
        email,
        password,
      });
      if (response.status === 200) {
        setIsLoggedIn(true);
        navigate('/');
      }
    } catch (error) {
      console.error('Signup error:', error.response.data);
      if(error.response?.data?.message){
        toast.error(error.response.data.message)
      }
      else(
        toast.error('Some error occured while signing up, please try again laters.')
      )
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-200 to-purple-400">
      <img
        onClick={() => navigate('/')}
        src={assets.logo}
        alt="Logo"
        className="absolute sm:top-6 sm:left-24 sm:w-32 top-5 left-4 w-28 cursor-pointer"
      />

      <div className="flex flex-col items-center justify-center gap-5 bg-slate-900 rounded-lg shadow-lg w-full m-5 p-5 sm:p-10 sm:w-100">
        <h1 className="text-white text-2xl sm:text-4xl font-semibold">
          Sign Up
        </h1>
        <p className="text-indigo-300 text-sm sm:text-base">
          Create your account
        </p>
        <form onSubmit={onSubmitHandler} className="w-full flex flex-col gap-5">
          <div className="flex items-center justify-center w-full bg-[#333A5C] px-4 py-2 gap-3 rounded-full">
            <img src={assets.person_icon} alt="personIcon" />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              type="text"
              placeholder="Full Name"
              required
              name="fullName"
              className="bg-transparent outline-none text-white placeholder:text-white"
            />
          </div>
          <div className="flex items-center justify-center w-full bg-[#333A5C] px-4 py-2 gap-3 rounded-full">
            <img src={assets.mail_icon} alt="mailIcon" />
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="Email"
              required
              name="email"
              className="bg-transparent outline-none text-white placeholder:text-white"
            />
          </div>
          <div className="flex items-center justify-center w-full bg-[#333A5C] px-4 py-2 gap-3 rounded-full">
            <img src={assets.lock_icon} alt="lockIcon" />
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Password"
              required
              name="password"
              className="bg-transparent outline-none text-white placeholder:text-white"
            />
          </div>
          <div>
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-indigo-500 to-indigo-900 text-white px-4 py-2 rounded-full cursor-pointer"
            >
              Sign Up
            </button>
          </div>
        </form>
        <p className="text-gray-400 text-sm mb-2">
          Already have an account?{' '}
          <span
            onClick={() => navigate('/login')}
            className="text-blue-400 cursor-pointer underline"
          >
            Sign In
          </span>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
