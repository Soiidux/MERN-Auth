import React from 'react'
import {Routes, Route} from 'react-router-dom'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import SignUp from './pages/Signup.jsx'
import Verify from './pages/Verify.jsx'
const App = () => {
  return (
    <div>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login/" element={<Login/>} />
        <Route path="/signup" element={<SignUp/>} />
        <Route path="/verify/:verificationToken" element={<Verify/>} />
      </Routes>
    </div>
  )
}

export default App
