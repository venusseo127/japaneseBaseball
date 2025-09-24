interface BaseballDiamondProps {
  bases: {
    first: boolean;
    second: boolean;
    third: boolean;
  };
}

export default function BaseballDiamond({ bases }: BaseballDiamondProps) {
  return (
    <div className="relative w-full max-w-md mx-auto h-56 mb-6">
      {/* Diamond Shape */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 rotate-45 border-2 border-neutral-400"></div>
      
      {/* Home Plate */}
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-6 h-6">
        <div className="w-full h-full bg-white border-2 border-neutral-400 rotate-45"></div>
      </div>
      
      {/* First Base */}
      <div className="absolute top-1/2 right-[calc(50%-80px)] transform -translate-y-1/2 w-6 h-6">
        <div className={`w-full h-full ${bases.first ? 'bg-primary' : 'bg-white border-2 border-neutral-400'}`}></div>
      </div>
      
      {/* Second Base */}
      <div className="absolute top-[calc(50%-80px)] left-1/2 transform -translate-x-1/2 w-6 h-6">
        <div className={`w-full h-full ${bases.second ? 'bg-primary' : 'bg-white border-2 border-neutral-400'}`}></div>
      </div>
      
      {/* Third Base */}
      <div className="absolute top-1/2 left-[calc(50%-80px)] transform -translate-y-1/2 w-6 h-6">
        <div className={`w-full h-full ${bases.third ? 'bg-primary' : 'bg-white border-2 border-neutral-400'}`}></div>
      </div>
      
      {/* Pitcher's Mound */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-neutral-300"></div>
    </div>
  );
}
