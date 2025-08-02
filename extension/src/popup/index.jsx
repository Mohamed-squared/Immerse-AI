import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { supabase } from '../supabaseClient';
import Auth from '../components/Auth';
import MainApp from '../components/MainApp';

const Popup = () => {
    const [session, setSession] = useState(null);

    useEffect(() => {
        // Check for an existing session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
        });

        // Listen for changes in auth state
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setSession(session);
                 // Also send session to background script
                chrome.runtime.sendMessage({ type: 'SESSION_UPDATE', payload: session });
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    return (
        <div className="container">
            {!session ? <Auth /> : <MainApp session={session} />}
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <Popup />
    </React.StrictMode>
);
