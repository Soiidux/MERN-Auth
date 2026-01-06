import { useParams } from "react-router-dom";
import { assets } from "../assets/assets.js";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";
const Verify = () => {
    const navigate = useNavigate();
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const [otp,setOTP] = useState(Array(6).fill(''));
    const [countdown,setCountdown] = useState(60);
    const verificationToken = useParams().verificationToken;
    const inputRefs = useRef([]);

    useEffect(() => {
    inputRefs.current[0].focus();

    (async function sendVerificationOTP() {
        try {
        axios.defaults.withCredentials = true;

        if (!verificationToken) {
            toast.error("Invalid verification link");
            return;
        }

        const response = await axios.get(
            `${backendUrl}/api/auth/users/verify/${verificationToken}`
        );

        if (response.status === 200) {
            toast.success(response.data.message);
        }
        } catch (error) {
        console.log("Verification error:", error.response?.data?.message);
        toast.error(error.response?.data?.message || "Verification failed");
        }
    })();

}, []);


    useEffect(() => {
        if (countdown === 0) {
            return;
        }
        const timerId = setInterval(() => {
            setCountdown((prevCountdown) => prevCountdown - 1);
        }, 1000);

        // Cleanup function
        return () => clearInterval(timerId);
    },[countdown])
    const onKeyDownHandler = (e,index) => {
        const newOtp = [...otp];
        const key = e.key;
        if(key === 'ArrowLeft'){
            if(index !== 0){
                inputRefs.current[index - 1].focus();
            }
            return;       
        }
        else if(key === 'ArrowRight'){
            if(index !== otp.length - 1){
                inputRefs.current[index + 1].focus();
            }
            return;
        }
        if(key === 'Backspace'){
            newOtp[index]='';
            setOTP(newOtp);
            if(index !== 0){
                inputRefs.current[index - 1].focus();
            }
            return;
        }
        if(isNaN(key) || key.length > 1 || key ===' ' || key === 'Enter' || key === 'Tab'){
            return;
        }

        if(index !== otp.length - 1){
            inputRefs.current[index + 1].focus();
        }
        newOtp[index] = key;
        setOTP(newOtp);
    }
    
    const onSubmitHandler = async (e) => {
        e.preventDefault();
        try {
            axios.defaults.withCredentials = true;
            const response = await axios.post(`${backendUrl}/api/auth/users/verify/${verificationToken}`,{
                OTP: otp.join('')
            });
            if(response.status === 200){
                toast.success(response.data.message);
                navigate('/login');
            }
        } catch (error) {
            if(error.response?.status === 403){
                toast.error(error.response?.data?.message);
                navigate('/login');
            }
            else{
                toast.error(error.response?.data?.message);
            }
        }
    }

    // --- New Resend OTP Handler ---
    const handleResendClick = () => {
        // --- Add your API call to resend OTP here ---
        toast.success("A new OTP has been sent.");

        // Restart the timer
        setCountdown(60);
        // setIsTimerActive(true); // <-- Remove this line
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
            Verification
            </h1>
            <p className="text-indigo-300 text-sm sm:text-base">
            Enter 6 digit code sent to your email ID
            </p>
            <form onSubmit={onSubmitHandler} className="w-full flex flex-col gap-5">
                <div className="flex justify-between">
                    {Array(6).fill(0).map((currentValue, index) => (
                        <input
                        key = {index}
                        type = 'text'
                        value = {otp[index]}
                        maxLength='1'
                        required
                        placeholder="0"
                        ref={(input)=>inputRefs.current[index]=input}
                        className = 'w-12 h-12 bg-[#333A5C] rounded-md text-center text-white text-xl'
                        style={{ caretColor: 'transparent' }}
                        onKeyDown={(e)=> onKeyDownHandler(e,index)}
                        onChange={()=>{}}
                        />
                    ))}
                </div>
                <div>
                    <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-indigo-500 to-indigo-900 text-white px-4 py-2 rounded-full cursor-pointer"
                    >
                    Submit
                    </button>
                </div>
            </form>
            <button
                type="button"
                onClick={handleResendClick}
                // This is the key: button is disabled if countdown > 0
                disabled={countdown > 0}
                className="text-blue-400 cursor-pointer underline disabled:text-gray-500 disabled:cursor-not-allowed disabled:no-underline"
            >
                {countdown > 0 
                    // Format time to show 0:05 instead of 0:5
                    ? `Resend OTP in 0:${countdown < 10 ? '0' : ''}${countdown}`
                    : "Resend OTP"
                }
            </button>
        </div>
    </div>
    );
}

export default Verify