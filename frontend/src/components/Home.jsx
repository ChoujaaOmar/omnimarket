import React, { useState, useEffect, lazy, Suspense } from "react";
import "./Home.css"; // Imported the updated home stylesheet
import { useAuth } from "../context/AuthContext";
import Card from "./card";
import Spinner from "./Spinner";
// const ProductsGrid = lazy(() => import("./ProductsGrid"));
import Grid from "./Grid";
export default function Home() {
    const { user } = useAuth();

    return (
        <>
            {user && (
                <div className="home-container">
                    <div className="home-header"></div>
                    <header className="home-header">
                        <h1 className="brand-title">OmniMarket</h1>
                        <button className="btn btn-primary">
                            Mock Login (Alice)
                        </button>
                    </header>
                    <main className="home-main">
                        <h2 className="section-title">Available Inventory</h2>
                        {/* <Suspense fallback={<Spinner />}> */}
                        <Grid />
                        {/* </Suspense> */}
                    </main>
                </div>
            )}
        </>
    );
}
