import React, { useState, useEffect, lazy, Suspense } from "react";
import "./Home.css";
import { useAuth } from "../context/AuthContext";
import Card from "./card";
import Spinner from "./Spinner";
import Grid from "./Grid";
import { NavLink } from "react-router-dom";
export default function Home() {
    const { user, cart } = useAuth();
    console.log("from home;: " , user)
    return (
        <>
            {user && (
                <div className="home-container">
                    <header className="home-header">
                        <h1 className="brand-title">OmniMarket</h1>
                    </header>
                    <main className="home-main">
                        <h2 className="section-title">Available Inventory</h2>
                        <Grid />
                    </main> 
                   
                </div>
            )}
        </>
    );
}
