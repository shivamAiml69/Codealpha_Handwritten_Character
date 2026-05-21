import { Link } from "react-router";
import { ArrowRight, ArrowDown } from "lucide-react";

export default function Architecture() {
  return (
    <div className="min-h-screen bg-[#0D0D14] p-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <Link to="/" className="text-[#94A3B8] hover:text-[#F5F5F0] text-sm">← Back</Link>
          <div className="flex gap-6">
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
          </div>
        </div>

        <h1
          className="mb-2"
          style={{
            fontSize: '3rem',
            fontFamily: 'Space Mono, monospace',
            fontWeight: 'bold',
            color: '#7C3AED'
          }}
        >
          Architecture
        </h1>
        <p className="text-[#94A3B8] mb-12">Neural network layer visualization</p>

        {/* CRNN Flow (Horizontal) */}
        <div className="mb-16">
          <h2
            className="mb-6"
            style={{
              fontSize: '1.5rem',
              fontFamily: 'Space Mono, monospace',
              color: '#F5F5F0'
            }}
          >
            CRNN Architecture (Letter Recognition)
          </h2>
          <div className="flex items-center gap-4 overflow-x-auto pb-4">
            {/* Conv Block */}
            <div className="bg-[#1E40AF]/20 border-2 border-[#1E40AF] rounded-2xl p-6 flex-shrink-0 w-48">
              <div
                className="mb-2"
                style={{
                  fontFamily: 'Space Mono, monospace',
                  fontWeight: 'bold',
                  color: '#1E40AF'
                }}
              >
                Conv Layers
              </div>
              <div className="text-sm text-[#94A3B8]" style={{ fontFamily: 'Space Mono, monospace' }}>
                32→64→128
              </div>
              <div className="text-xs text-[#94A3B8] mt-2">28×28×1 → 7×7×128</div>
            </div>

            <ArrowRight className="flex-shrink-0" style={{ color: '#7C3AED' }} />

            {/* Reshape */}
            <div className="bg-[#0D9488]/20 border-2 border-[#0D9488] rounded-2xl p-6 flex-shrink-0 w-48">
              <div
                className="mb-2"
                style={{
                  fontFamily: 'Space Mono, monospace',
                  fontWeight: 'bold',
                  color: '#0D9488'
                }}
              >
                Reshape
              </div>
              <div className="text-sm text-[#94A3B8]" style={{ fontFamily: 'Space Mono, monospace' }}>
                To Sequence
              </div>
              <div className="text-xs text-[#94A3B8] mt-2">7×7×128 → 49×128</div>
            </div>

            <ArrowRight className="flex-shrink-0" style={{ color: '#7C3AED' }} />

            {/* BiLSTM */}
            <div className="bg-[#7C3AED]/20 border-2 border-[#7C3AED] rounded-2xl p-6 flex-shrink-0 w-48">
              <div
                className="mb-2"
                style={{
                  fontFamily: 'Space Mono, monospace',
                  fontWeight: 'bold',
                  color: '#7C3AED'
                }}
              >
                BiLSTM
              </div>
              <div className="text-sm text-[#94A3B8]" style={{ fontFamily: 'Space Mono, monospace' }}>
                2 layers
              </div>
              <div className="text-xs text-[#94A3B8] mt-2">256 hidden units</div>
            </div>

            <ArrowRight className="flex-shrink-0" style={{ color: '#7C3AED' }} />

            {/* Dense */}
            <div className="bg-[#DC2626]/20 border-2 border-[#DC2626] rounded-2xl p-6 flex-shrink-0 w-48">
              <div
                className="mb-2"
                style={{
                  fontFamily: 'Space Mono, monospace',
                  fontWeight: 'bold',
                  color: '#DC2626'
                }}
              >
                Dense
              </div>
              <div className="text-sm text-[#94A3B8]" style={{ fontFamily: 'Space Mono, monospace' }}>
                Fully Connected
              </div>
              <div className="text-xs text-[#94A3B8] mt-2">256 → 26</div>
            </div>

            <ArrowRight className="flex-shrink-0" style={{ color: '#7C3AED' }} />

            {/* Softmax */}
            <div className="bg-[#F59E0B]/20 border-2 border-[#F59E0B] rounded-2xl p-6 flex-shrink-0 w-48">
              <div
                className="mb-2"
                style={{
                  fontFamily: 'Space Mono, monospace',
                  fontWeight: 'bold',
                  color: '#F59E0B'
                }}
              >
                Softmax
              </div>
              <div className="text-sm text-[#94A3B8]" style={{ fontFamily: 'Space Mono, monospace' }}>
                Activation
              </div>
              <div className="text-xs text-[#94A3B8] mt-2">26 classes (A-Z)</div>
            </div>
          </div>

          {/* Code Snippet */}
          <div className="bg-[#111111] rounded-2xl p-6 mt-6">
            <pre className="text-sm overflow-x-auto" style={{ fontFamily: 'Space Mono, monospace' }}>
              <code>
                <span style={{ color: '#1E40AF' }}>conv1</span> = Conv2D(<span style={{ color: '#F59E0B' }}>32</span>, <span style={{ color: '#F59E0B' }}>3</span>)<span style={{ color: '#94A3B8' }}>(input)</span>{'\n'}
                <span style={{ color: '#1E40AF' }}>conv2</span> = Conv2D(<span style={{ color: '#F59E0B' }}>64</span>, <span style={{ color: '#F59E0B' }}>3</span>)<span style={{ color: '#94A3B8' }}>(conv1)</span>{'\n'}
                <span style={{ color: '#0D9488' }}>reshape</span> = Reshape(<span style={{ color: '#94A3B8' }}>(49, 128)</span>)<span style={{ color: '#94A3B8' }}>(conv2)</span>{'\n'}
                <span style={{ color: '#7C3AED' }}>lstm</span> = Bidirectional(LSTM(<span style={{ color: '#F59E0B' }}>256</span>))<span style={{ color: '#94A3B8' }}>(reshape)</span>{'\n'}
                <span style={{ color: '#DC2626' }}>dense</span> = Dense(<span style={{ color: '#F59E0B' }}>26</span>)<span style={{ color: '#94A3B8' }}>(lstm)</span>{'\n'}
                <span style={{ color: '#F59E0B' }}>output</span> = Softmax()<span style={{ color: '#94A3B8' }}>(dense)</span>
              </code>
            </pre>
          </div>
        </div>

        {/* CNN Stack (Vertical) */}
        <div>
          <h2
            className="mb-6"
            style={{
              fontSize: '1.5rem',
              fontFamily: 'Space Mono, monospace',
              color: '#F5F5F0'
            }}
          >
            CNN Architecture (Digit Recognition)
          </h2>
          <div className="flex items-start gap-8">
            {/* Flow */}
            <div className="flex flex-col items-center gap-4 flex-shrink-0">
              {/* Conv Block */}
              <div className="bg-[#1E40AF]/20 border-2 border-[#1E40AF] rounded-2xl p-6 w-64">
                <div
                  className="mb-2"
                  style={{
                    fontFamily: 'Space Mono, monospace',
                    fontWeight: 'bold',
                    color: '#1E40AF'
                  }}
                >
                  Conv Block 1
                </div>
                <div className="text-sm text-[#94A3B8]" style={{ fontFamily: 'Space Mono, monospace' }}>
                  Conv2D(32) + ReLU + MaxPool
                </div>
                <div className="text-xs text-[#94A3B8] mt-2">28×28×1 → 14×14×32</div>
              </div>

              <ArrowDown className="flex-shrink-0" style={{ color: '#4F46E5' }} />

              {/* Conv Block 2 */}
              <div className="bg-[#1E40AF]/20 border-2 border-[#1E40AF] rounded-2xl p-6 w-64">
                <div
                  className="mb-2"
                  style={{
                    fontFamily: 'Space Mono, monospace',
                    fontWeight: 'bold',
                    color: '#1E40AF'
                  }}
                >
                  Conv Block 2
                </div>
                <div className="text-sm text-[#94A3B8]" style={{ fontFamily: 'Space Mono, monospace' }}>
                  Conv2D(64) + ReLU + MaxPool
                </div>
                <div className="text-xs text-[#94A3B8] mt-2">14×14×32 → 7×7×64</div>
              </div>

              <ArrowDown className="flex-shrink-0" style={{ color: '#4F46E5' }} />

              {/* Flatten */}
              <div className="bg-[#94A3B8]/20 border-2 border-[#94A3B8] rounded-2xl p-6 w-64">
                <div
                  className="mb-2"
                  style={{
                    fontFamily: 'Space Mono, monospace',
                    fontWeight: 'bold',
                    color: '#94A3B8'
                  }}
                >
                  Flatten
                </div>
                <div className="text-sm text-[#94A3B8]" style={{ fontFamily: 'Space Mono, monospace' }}>
                  Reshape to 1D
                </div>
                <div className="text-xs text-[#94A3B8] mt-2">7×7×64 → 3136</div>
              </div>

              <ArrowDown className="flex-shrink-0" style={{ color: '#4F46E5' }} />

              {/* Dense */}
              <div className="bg-[#D97706]/20 border-2 border-[#D97706] rounded-2xl p-6 w-64">
                <div
                  className="mb-2"
                  style={{
                    fontFamily: 'Space Mono, monospace',
                    fontWeight: 'bold',
                    color: '#D97706'
                  }}
                >
                  Dense Layer
                </div>
                <div className="text-sm text-[#94A3B8]" style={{ fontFamily: 'Space Mono, monospace' }}>
                  Fully Connected + ReLU
                </div>
                <div className="text-xs text-[#94A3B8] mt-2">3136 → 128</div>
              </div>

              <ArrowDown className="flex-shrink-0" style={{ color: '#4F46E5' }} />

              {/* Softmax */}
              <div className="bg-[#F59E0B]/20 border-2 border-[#F59E0B] rounded-2xl p-6 w-64">
                <div
                  className="mb-2"
                  style={{
                    fontFamily: 'Space Mono, monospace',
                    fontWeight: 'bold',
                    color: '#F59E0B'
                  }}
                >
                  Softmax
                </div>
                <div className="text-sm text-[#94A3B8]" style={{ fontFamily: 'Space Mono, monospace' }}>
                  Activation
                </div>
                <div className="text-xs text-[#94A3B8] mt-2">10 classes (0-9)</div>
              </div>
            </div>

            {/* Code Snippet */}
            <div className="bg-[#111111] rounded-2xl p-6 flex-1">
              <pre className="text-sm" style={{ fontFamily: 'Space Mono, monospace' }}>
                <code>
                  <span style={{ color: '#1E40AF' }}>conv1</span> = Conv2D(<span style={{ color: '#F59E0B' }}>32</span>, <span style={{ color: '#F59E0B' }}>3</span>, activation=<span style={{ color: '#06B6D4' }}>'relu'</span>)<span style={{ color: '#94A3B8' }}>(input)</span>{'\n'}
                  <span style={{ color: '#1E40AF' }}>pool1</span> = MaxPooling2D(<span style={{ color: '#F59E0B' }}>2</span>)<span style={{ color: '#94A3B8' }}>(conv1)</span>{'\n'}
                  {'\n'}
                  <span style={{ color: '#1E40AF' }}>conv2</span> = Conv2D(<span style={{ color: '#F59E0B' }}>64</span>, <span style={{ color: '#F59E0B' }}>3</span>, activation=<span style={{ color: '#06B6D4' }}>'relu'</span>)<span style={{ color: '#94A3B8' }}>(pool1)</span>{'\n'}
                  <span style={{ color: '#1E40AF' }}>pool2</span> = MaxPooling2D(<span style={{ color: '#F59E0B' }}>2</span>)<span style={{ color: '#94A3B8' }}>(conv2)</span>{'\n'}
                  {'\n'}
                  <span style={{ color: '#94A3B8' }}>flatten</span> = Flatten()<span style={{ color: '#94A3B8' }}>(pool2)</span>{'\n'}
                  {'\n'}
                  <span style={{ color: '#D97706' }}>dense</span> = Dense(<span style={{ color: '#F59E0B' }}>128</span>, activation=<span style={{ color: '#06B6D4' }}>'relu'</span>)<span style={{ color: '#94A3B8' }}>(flatten)</span>{'\n'}
                  {'\n'}
                  <span style={{ color: '#F59E0B' }}>output</span> = Dense(<span style={{ color: '#F59E0B' }}>10</span>, activation=<span style={{ color: '#06B6D4' }}>'softmax'</span>)<span style={{ color: '#94A3B8' }}>(dense)</span>{'\n'}
                  {'\n'}
                  <span style={{ color: '#94A3B8' }}>model</span> = Model(inputs=input, outputs=output)
                </code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
