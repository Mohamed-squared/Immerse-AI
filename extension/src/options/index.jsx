import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { supabase } from '../supabaseClient';

const Options = () => {
    const [session, setSession] = useState(null);
    const [learnedWords, setLearnedWords] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            if (session) {
                fetchLearnedWords(session.user.id);
            } else {
                setLoading(false);
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setSession(session);
                if (session) {
                    fetchLearnedWords(session.user.id);
                } else {
                    setLearnedWords([]);
                }
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    const fetchLearnedWords = async (userId) => {
        setLoading(true);
        // For simplicity, fetching all words. In a real app, you'd paginate this.
        const { data, error } = await supabase
            .from('learned_words')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching words:', error);
        } else {
            setLearnedWords(data);
        }
        setLoading(false);
    };

    const handleDelete = async (wordId) => {
        if (confirm('Are you sure you want to delete this word? This cannot be undone.')) {
            const { error } = await supabase
                .from('learned_words')
                .delete()
                .eq('id', wordId);

            if (error) {
                alert('Failed to delete word.');
            } else {
                setLearnedWords(learnedWords.filter(word => word.id !== wordId));
                // You would also need to update the word count here via an RPC call
            }
        }
    };

    if (loading) {
        return <h1>Loading...</h1>
    }

    if (!session) {
        return <h1>Please log in via the extension popup to see your options.</h1>
    }

    return (
        <div style={{maxWidth: '800px', margin: 'auto', padding: '20px'}}>
            <h1>Your Learned Words</h1>
            <p>Here you can review and manage all the words you've learned so far.</p>

            <table>
                <thead>
                    <tr>
                        <th>Original Word</th>
                        <th>Translation</th>
                        <th>Language</th>
                        <th>Date Learned</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {learnedWords.map(word => (
                        <tr key={word.id}>
                            <td>{word.original_word}</td>
                            <td>{word.ai_response_data?.primary_translation?.word}</td>
                            <td>{word.language_code}</td>
                            <td>{new Date(word.created_at).toLocaleDateString()}</td>
                            <td>
                                <button onClick={() => handleDelete(word.id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <Options />
    </React.StrictMode>
);
