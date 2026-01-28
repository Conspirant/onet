
import { Share2, Check } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';
import { toast } from 'sonner';

export function ShareButton() {
    const [copied, setCopied] = useState(false);

    const handleShare = async () => {
        const url = window.location.href;

        // Try native share first
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'The One Turn',
                    text: 'This sentence has been touched by someone you will never know.',
                    url,
                });
                return;
            } catch (err) {
                // Fallback to copy if share fails or is cancelled
            }
        }

        // Fallback to clipboard
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            toast("Link copied to clipboard");
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            toast.error("Failed to copy link");
        }
    };

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={handleShare}
            className="absolute top-8 right-8 z-50 rounded-full w-10 h-10 bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all duration-300 backdrop-blur-sm border border-white/5"
        >
            <div className={`transition-all duration-300 ${copied ? 'scale-0 opacity-0 absolute' : 'scale-100 opacity-100'}`}>
                <Share2 className="w-4 h-4" />
            </div>
            <div className={`transition-all duration-300 ${copied ? 'scale-100 opacity-100' : 'scale-0 opacity-0 absolute'}`}>
                <Check className="w-4 h-4 text-emerald-400" />
            </div>
        </Button>
    );
}
