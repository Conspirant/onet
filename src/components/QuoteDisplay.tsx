import { useState, useEffect } from 'react';

const QUOTES = [
    "Man is condemned to be free; because once thrown into the world, he is responsible for everything he does.",
    "He who has a why to live can bear almost any how.",
    "The unexamined life is not worth living.",
    "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
    "I think, therefore I am.",
    "To be is to be perceived.",
    "Life must be understood backward. But it must be lived forward.",
    "We live in the best of all possible worlds.",
    "That which does not kill us makes us stronger.",
    "The universe is change; our life is what our thoughts make it.",
    "Everything we hear is an opinion, not a fact. Everything we see is a perspective, not the truth.",
    "The only true wisdom is in knowing you know nothing.",
    "There is nothing permanent except change.",
    "Happiness depends upon ourselves.",
    "No man's knowledge here can go beyond his experience.",
    "Liberty consists in doing what one desires.",
    "It is not want but rather the abundance of things that creates avarice.",
    "The soul becomes dyed with the color of its thoughts.",
    "Time is the substance from which I am made.",
    "We are all in the gutter, but some of us are looking at the stars."
];

export function QuoteDisplay() {
    const [quote, setQuote] = useState("");
    const [fade, setFade] = useState(false);

    useEffect(() => {
        // Pick random initial quote
        setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);

        const interval = setInterval(() => {
            setFade(true);
            setTimeout(() => {
                setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
                setFade(false);
            }, 1000);
        }, 10000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className={`fixed bottom-8 left-0 right-0 p-4 text-center pointer-events-none transition-opacity duration-1000 ${fade ? 'opacity-0' : 'opacity-100'}`}>
            <p className="text-muted-foreground/40 text-xs md:text-sm tracking-[0.2em] uppercase font-light max-w-2xl mx-auto">
                {quote}
            </p>
        </div>
    );
}
