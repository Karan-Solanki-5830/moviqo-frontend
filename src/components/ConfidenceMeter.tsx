import React from 'react';

interface ConfidenceMeterProps {
    percentage?: number;
}

const ConfidenceMeter: React.FC<ConfidenceMeterProps> = ({ percentage = 72 }) => {
    return (
        <div className="flex flex-col gap-1.5 w-full max-w-[200px]">
            <div className="flex justify-between items-center text-[10px] uppercase tracking-widest font-bold">
                <span className="text-zinc-400">Recommendation confidence</span>
                <span className="text-deadpool-red">{percentage}%</span>
            </div>
            <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div
                    className="h-full bg-gradient-to-r from-deadpool-red to-deadpool-crimson rounded-full"
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
};

export default ConfidenceMeter;
