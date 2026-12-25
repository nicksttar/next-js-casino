const P = {
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.400-6.400-1.400 1.400M7 17l-1.400 1.400m12.800 0L17 17M7 7 5.600 5.600" /></>,
  moon: <path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500Z" />,
  sound: <><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" /><path d="M15.500 9a4 4 0 0 1 0 6m2.500-8.500a8 8 0 0 1 0 11" /></>,
  mute: <><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" /><path d="m16 9.500 5 5m0-5-5 5" /></>,
  user: <><circle cx="12" cy="8.500" r="3.500" /><path d="M5 20c.7-3.500 3.500-5.500 7-5.500s6.300 2 7 5.500" /></>,
  back: <path d="M19 12H5m6-6-6 6 6 6" />,
};
export default function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[name]}</svg>
  );
}
