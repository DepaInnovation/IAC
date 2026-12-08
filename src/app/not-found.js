import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '24px',
        background: '#04060b',
        color: '#f6f8fc'
      }}
    >
      <p style={{ fontSize: '12px', letterSpacing: '0.28em', color: '#7dd3fc', marginBottom: '12px' }}>
        404 • LOST IN SPACE
      </p>
      <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 600, marginBottom: '12px' }}>
        ไม่พบหน้าที่คุณต้องการ
      </h1>
      <p style={{ fontSize: '14px', color: 'rgba(236, 240, 248, 0.65)', marginBottom: '28px' }}>
        เส้นทางนี้อาจถูกย้ายหรือไม่มีอยู่ในระบบ Islamic Astronomy Center
      </p>
      <Link
        href="/"
        style={{
          padding: '10px 22px',
          borderRadius: '999px',
          background: 'rgba(125, 211, 252, 0.14)',
          border: '1px solid rgba(125, 211, 252, 0.4)',
          color: '#7dd3fc',
          textDecoration: 'none',
          fontSize: '14px'
        }}
      >
        กลับหน้าหลัก
      </Link>
    </main>
  );
}
