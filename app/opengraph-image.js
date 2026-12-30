import { ImageResponse } from 'next/og';

export const alt = 'Maison Véra';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F7F5F0',
          color: '#171717',
        }}
      >
        <div style={{ fontSize: 92, letterSpacing: 18 }}>MAISON VÉRA</div>
        <div style={{ width: 120, height: 2, background: '#B89B65', margin: '36px 0' }} />
        <div style={{ fontSize: 34, color: '#66615A' }}>Sarees, kurtis and menswear</div>
      </div>
    ),
    size
  );
}
