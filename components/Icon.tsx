const paths = {
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  back: 'M20 12H5m6-6-6 6 6 6',
  diagonal: 'M5 19 19 5M7 5h12v12',
  terminal: 'm4 6 6 6-6 6m9 0h7',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  close: 'm6 6 12 12M18 6 6 18',
  relay: 'M3 9h5l2-5 4 16 2-5h5M3 15h4m10-6h4',
  dock: 'm12 2 9 5-9 5-9-5 9-5Zm-9 10 9 5 9-5M3 17l9 5 9-5',
  index: 'M4 5h16M4 12h12M4 19h8m6-2 3 3m-2-5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
}

export type IconName = keyof typeof paths

export default function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
