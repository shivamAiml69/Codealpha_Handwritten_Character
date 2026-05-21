import { Link } from "react-router";

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#0D0D0D] relative overflow-hidden flex flex-col">
      {/* Top Navigation */}
      <div className="relative z-10 p-8 flex justify-end gap-6">
        <Link
          to="/upload"
          className="text-[#94A3B8] hover:text-[#EC4899] transition-colors"
          style={{ fontFamily: 'Space Mono, monospace' }}
        >
          Upload
        </Link>
        <Link
          to="/dashboard"
          className="text-[#94A3B8] hover:text-[#84CC16] transition-colors"
          style={{ fontFamily: 'Space Mono, monospace' }}
        >
          Dashboard
        </Link>
        <Link
          to="/architecture"
          className="text-[#94A3B8] hover:text-[#7C3AED] transition-colors"
          style={{ fontFamily: 'Space Mono, monospace' }}
        >
          Architecture
        </Link>
      </div>

      {/* Radial glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="w-[600px] h-[600px] rounded-full opacity-30"
          style={{
            background: 'radial-gradient(circle, #F59E0B 0%, transparent 70%)'
          }}
        />
      </div>

      <div className="flex-1 flex items-center justify-center">{/* Main content container */}

      {/* Background scattered characters */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.04]" style={{ fontFamily: 'Space Mono, monospace' }}>
        <div className="text-[#F5F5F0] text-6xl absolute top-[10%] left-[15%]">A</div>
        <div className="text-[#F5F5F0] text-6xl absolute top-[20%] right-[25%]">7</div>
        <div className="text-[#F5F5F0] text-6xl absolute top-[40%] left-[8%]">B</div>
        <div className="text-[#F5F5F0] text-6xl absolute top-[60%] right-[12%]">3</div>
        <div className="text-[#F5F5F0] text-6xl absolute bottom-[20%] left-[30%]">9</div>
        <div className="text-[#F5F5F0] text-6xl absolute bottom-[35%] right-[35%]">K</div>
      </div>

        {/* Main content */}
        <div className="relative z-10 text-center px-8 max-w-4xl">
          <h1
            className="mb-6"
            style={{
              fontFamily: 'Space Mono, monospace',
              fontSize: '3.5rem',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              lineHeight: '1.2'
            }}
          >
            Teach Machines to Read Handwriting
          </h1>

          <p className="text-[#94A3B8] text-xl mb-12 max-w-2xl mx-auto">
            Draw digits or letters on canvas and watch dual neural networks predict in real-time
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-4 justify-center mb-16">
            <Link
              to="/canvas?mode=digit"
              className="px-8 py-4 bg-[#F59E0B] text-[#0D0D0D] rounded-full transition-all hover:brightness-110 hover:scale-105"
              style={{ fontFamily: 'Space Mono, monospace', fontWeight: 'bold' }}
            >
              Draw a Digit →
            </Link>
            <Link
              to="/canvas?mode=letter"
              className="px-8 py-4 bg-transparent text-[#DC2626] border-2 border-[#DC2626] rounded-full transition-all hover:bg-[#DC2626] hover:text-[#F5F5F0]"
              style={{ fontFamily: 'Space Mono, monospace', fontWeight: 'bold' }}
            >
              Draw a Letter →
            </Link>
            <Link
              to="/word"
              className="px-8 py-4 rounded-full transition-all hover:brightness-110 hover:scale-105"
              style={{ fontFamily: 'Space Mono, monospace', fontWeight: 'bold',
                background: 'linear-gradient(135deg, #06B6D4, #7C3AED)',
                color: '#0D0D0D' }}
            >
              ✍️ Recognise a Word →
            </Link>
          </div>

          {/* Stats cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="bg-[#111111] rounded-2xl p-6 border-l-4 border-[#1E40AF]">
              <div className="text-[#F59E0B] text-4xl mb-2" style={{ fontFamily: 'Space Mono, monospace', fontWeight: 'bold' }}>99%</div>
              <div className="text-[#F5F5F0]">Digit Accuracy</div>
            </div>
            <div className="bg-[#111111] rounded-2xl p-6 border-l-4 border-[#06B6D4]">
              <div className="text-[#F59E0B] text-4xl mb-2" style={{ fontFamily: 'Space Mono, monospace', fontWeight: 'bold' }}>95%</div>
              <div className="text-[#F5F5F0]">Letter Accuracy</div>
            </div>
            <div className="bg-[#111111] rounded-2xl p-6 border-l-4 border-[#84CC16]">
              <div className="text-[#F59E0B] text-4xl mb-2" style={{ fontFamily: 'Space Mono, monospace', fontWeight: 'bold' }}>26</div>
              <div className="text-[#F5F5F0]">Letter Classes</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
