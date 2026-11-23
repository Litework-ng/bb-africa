type Props = {
  className: string;
};

const RIBBONS = [
  'M-80 80 C 120 20, 280 160, 480 90 S 720 40, 880 100 L 880 420 L -80 420 Z',
  'M-80 140 C 140 70, 300 210, 500 140 S 740 90, 880 150 L 880 420 L -80 420 Z',
  'M-80 200 C 160 130, 320 260, 520 190 S 760 140, 880 210 L 880 420 L -80 420 Z',
  'M-80 260 C 180 190, 340 310, 540 240 S 780 190, 880 270 L 880 420 L -80 420 Z',
  'M-80 320 C 200 250, 360 360, 560 290 S 800 240, 880 330 L 880 420 L -80 420 Z',
];

export default function NewsletterMotif({ className }: Props) {
  return (
    <div className={className} aria-hidden="true">
      <svg
        className="newsletter-motif-art"
        viewBox="0 0 800 420"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {RIBBONS.map((path, index) => (
          <g key={path}>
            <path
              d={path}
              fill={index % 2 === 0 ? '#11171e' : '#171e26'}
              opacity={0.45 + index * 0.06}
            />
            <path
              d={path}
              stroke="rgba(255,255,255,0.045)"
              strokeWidth="1.2"
              fill="none"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
