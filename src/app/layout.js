export const metadata = {
  title: 'Islamic Astronomy Center | ศูนย์ดาราศาสตร์อิสลาม',
  description: 'ชมรมดาราศาสตร์อิสลาม โรงเรียนธรรมวิทยามูลนิธิ จังหวัดยะลา'
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Noto+Sans+Thai:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        style={{
          margin: 0,
          backgroundColor: '#04060b',
          color: '#f6f8fc',
          fontFamily: "'Space Grotesk', 'Noto Sans Thai', sans-serif"
        }}
      >
        {children}
      </body>
    </html>
  );
}
