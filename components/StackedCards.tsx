import React from 'react';

const Card: React.FC<{ 
  rank: string; 
  suit: string; 
  color: string; 
  rotation: string; 
  translateX: string; 
  translateY: string; 
  zIndex: number;
}> = ({ rank, suit, color, rotation, translateX, translateY, zIndex }) => {
  return (
    <div 
      className={`absolute w-20 h-28 bg-[#F8F8F5] rounded-[2px] border border-gray-300 shadow-[2px_3px_5px_rgba(0,0,0,0.6)] flex flex-col justify-between p-2 select-none ${color}`}
      style={{
        transform: `translate(${translateX}, ${translateY}) rotate(${rotation})`,
        zIndex,
        backfaceVisibility: 'hidden',
      }}
    >
      <div className="flex flex-col items-center leading-none">
        <span className="font-serif font-bold text-lg">{rank}</span>
        <span className="text-lg -mt-1">{suit}</span>
      </div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl opacity-90">
        {suit}
      </div>
      <div className="flex flex-col items-center leading-none rotate-180">
        <span className="font-serif font-bold text-lg">{rank}</span>
        <span className="text-lg -mt-1">{suit}</span>
      </div>
    </div>
  );
};

const StackedCards: React.FC = () => {
  return (
    <div className="absolute top-8 right-12 z-0 hidden xl:block pointer-events-none opacity-90">
       <div className="relative">
          {/* Stack of Cards - Royal Flush Spades Theme */}
          <Card rank="Q" suit="♠" color="text-black" rotation="-12deg" translateX="-35px" translateY="12px" zIndex={1} />
          <Card rank="K" suit="♠" color="text-black" rotation="-4deg" translateX="-15px" translateY="4px" zIndex={2} />
          <Card rank="A" suit="♠" color="text-black" rotation="8deg" translateX="10px" translateY="0px" zIndex={3} />
       </div>
    </div>
  );
};

export default StackedCards;