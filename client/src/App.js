import { useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import{GoogleOAuthProvider,GoogleLogin} from '@react-oauth/google';

const API = process.env.REACT_APP_URL  || "http://localhost:4000";
const GOOGLE_CLIENT_ID=process.env.GOOGLE_CLIENT_ID;
function App() {
  const [st, setSt] = useState(false); // false = Register, true = Login
  const [token, setToken] = useState(localStorage.getItem("token"));

  const [Fname, setFName] = useState("");
  const [Lname, setLName] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
 

  // REGISTER
  const save = async () => {
    try {
      await axios.post(API + "/login", {
        Fname,
        Lname,
        dob,
        email,
        password,
      });
      alert("Registered successfully");
      setSt(true);
      setFName("");
      setLName("");
      setDob("");
      setEmail("");
      setPassword(""); 
    } catch (err) {
      alert("Registration failed");
    }
  };

  // LOGIN
  const log = async () => {
    try {
      const res = await axios.post(API + "/log", { email, password });
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
      setFName("");
      setLName("");
      setDob("");
      setEmail("");
      setPassword("");
    } catch (err) {
      alert("Login failed");
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };
   const googleLogin =async(credentialsResponse)=>{
        try{
          const res =await axios.post(`${API}/auth/google`,{
            id_token :credentialsResponse.credential,
          })
          localStorage.setItem("token",res.data.token);
          setToken(res.data.token);
        }
        catch(err){
          alert(err.response?.data?.message || "Google Signin-Failed")
        }
  }
  if (token) {
    return (
      
      <div className="container mt-5 text-center">
        <h3>Welcome! Logged in 🎉</h3>
        <button className="btn btn-danger mt-3" onClick={logout}>
          Logout
        </button>
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
    <div className="container d-flex justify-content-center align-items-center min-vh-100">
      <div className="card shadow p-4" style={{ width: "420px" }}>
        {st ? (
          <>
            {/* LOGIN */}
            <h3 className="text-center mb-3">Login</h3>

            <input
              className="form-control mb-2"
              placeholder="Email"
               autoComplete="off"
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              className="form-control mb-3"
              placeholder="Password"
               autoComplete="off"
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="btn btn-primary w-100" onClick={log}>
              Login
            </button>

            <p
              className="text-center mt-2"
              style={{ cursor: "pointer" }}
              onClick={() => setSt(false)}
            >
              Go to Registration
            </p>
          </>
        ) : (
          <>
            {/* REGISTER */}
            <h3 className="text-center mb-3">Registration</h3>

            <input
              className="form-control mb-2"
              placeholder="First Name"
              onChange={(e) => setFName(e.target.value)}
            />

            <input
              className="form-control mb-2"
              placeholder="Last Name"
              onChange={(e) => setLName(e.target.value)}
            />

            <input
              type="date"
              className="form-control mb-2"
              onChange={(e) => setDob(e.target.value)}
            />

            <input
              className="form-control mb-2"
              placeholder="Email"
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              className="form-control mb-3"
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="btn btn-primary w-100" onClick={save}>
              Register
            </button>
            <br/>
             <GoogleLogin
              onSuccess={googleLogin}
              onError={()=>alert("Google login Failed")}
              size='medium'
              width="380px"
            />
            <p
              className="text-center mt-2"
              style={{ cursor: "pointer" }}
              onClick={() => setSt(true)}
            >
              Go to Login
            </p>
          </>
        )}
        
      </div>
    </div>
    
  </GoogleOAuthProvider>
  );
}

export default App;
