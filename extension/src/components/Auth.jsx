import React, { useState } from 'react';
import { supabase } from '../supabaseClient';

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [message, setMessage] = useState('');

  const handleAuth = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    const authMethod = isLogin ? supabase.auth.signInWithPassword : supabase.auth.signUp;

    const { error } = await authMethod({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
    } else {
        if(!isLogin) setMessage('Check your email for the confirmation link!');
    }
    setLoading(false);
  };

  return (
    <div>
      <h2>{isLogin ? 'Sign In' : 'Sign Up'}</h2>
      <p>{isLogin ? 'Sign in to your Immerse-AI account.' : 'Create a new account.'}</p>
      <form onSubmit={handleAuth}>
        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? <span>Loading...</span> : <span>{isLogin ? 'Sign In' : 'Sign Up'}</span>}
        </button>
      </form>
      {message && <p>{message}</p>}
      <button onClick={() => setIsLogin(!isLogin)} disabled={loading}>
        {isLogin ? 'Need an account? Sign Up' : 'Have an account? Sign In'}
      </button>
    </div>
  );
}
