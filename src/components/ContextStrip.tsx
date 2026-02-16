import { Clock, Globe, Calendar, DollarSign } from 'lucide-react';

interface ContextStripProps {
    date?: string;
    runtime?: string;
    language?: string;
    revenue?: string;
}

const ContextStrip: React.FC<ContextStripProps> = ({
    date = "2024-01-01",
    runtime = "1h 56m",
    language = "English",
    revenue
}) => {
    return (
        <div className="flex flex-wrap items-center gap-4 text-[10px] md:text-xs font-medium text-zinc-300 uppercase tracking-widest my-3 opacity-90 backdrop-blur-sm bg-black/20 p-2 rounded-lg border border-white/5 inline-flex">
            <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                <span>{date}</span>
            </div>

            {runtime && (
                <>
                    <div className="w-1 h-1 rounded-full bg-zinc-600" />
                    <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-zinc-400" />
                        <span className="text-zinc-500">Runtime</span>
                        <span>{runtime}</span>
                    </div>
                </>
            )}

            {revenue && (
                <div className="flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-green-500" />
                    <span className="text-zinc-500">Revenue</span>
                    <span>{revenue}</span>
                </div>
            )}
        </div>
    );
};

export default ContextStrip;
