import { Space_Grotesk, Noto_Sans_Thai, Amiri } from 'next/font/google';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap'
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ['thai'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-noto-sans-thai',
  display: 'swap'
});

const amiri = Amiri({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-amiri',
  display: 'swap'
});

export const metadata = {
  title: 'Islamic Astronomy Center | ศูนย์ดาราศาสตร์อิสลาม',
  description: 'ชมรมดาราศาสตร์อิสลาม โรงเรียนธรรมวิทยามูลนิธิ จังหวัดยะลา'
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" className={`${spaceGrotesk.variable} ${notoSansThai.variable} ${amiri.variable}`}>
      <body
        style={{
          margin: 0,
          backgroundColor: '#04060b',
          color: '#f6f8fc',
          fontFamily: "var(--font-space-grotesk), var(--font-noto-sans-thai), sans-serif"
        }}
      >
        {children}
      </body>
    </html>
  );
}
