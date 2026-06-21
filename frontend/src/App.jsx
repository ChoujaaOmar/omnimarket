import {useState} from "react";
import RegisterForm from "./components/RegisterForm";
import LoginForm from "./components/LoginForm";
import HomePage from "./components/HomePage";
import { useAuth } from "./context/AuthContext";

function App() {
    const auth = useAuth()
    console.log(auth.user)
    return (
        <div className="app-container">
            
            {!auth.user ? <RegisterForm></RegisterForm> : <HomePage></HomePage>}

           
        </div>
    );


    
}

export default App;
