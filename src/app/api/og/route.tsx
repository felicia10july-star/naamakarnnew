import { ImageResponse } from '@vercel/og';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const title = searchParams.get('title') || 'Naamakaran';
    const subtitle = searchParams.get('subtitle') || 'Hindu Baby Name Guide';
    const theme = searchParams.get('theme') || 'orange';
    const sizeParam = searchParams.get('size') || 'og';
    const isPinterest = sizeParam === 'pinterest';
    const width = isPinterest ? 1000 : 1200;
    const height = isPinterest ? 1500 : 630;

    const bgGradient = theme === 'orange'
      ? 'linear-gradient(to bottom right, #fff7ed, #ffedd5)'
      : 'linear-gradient(to bottom right, #f8fafc, #f1f5f9)';

    const primaryColor = theme === 'orange' ? '#b34200' : '#1e293b';
    const secondaryColor = theme === 'orange' ? '#d96b00' : '#64748b';

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundImage: bgGradient,
            padding: isPinterest ? '90px 70px' : '64px',
            fontFamily: 'sans-serif',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'white',
              width: '100%',
              height: '100%',
              borderRadius: '30px',
              border: `2px solid ${secondaryColor}40`,
              padding: isPinterest ? '80px 60px' : '56px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                display: 'flex',
                fontSize: isPinterest ? '88px' : '74px',
                fontWeight: 900,
                color: primaryColor,
                marginBottom: '24px',
                lineHeight: 1.1,
              }}
            >
              {title}
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: isPinterest ? '44px' : '36px',
                color: secondaryColor,
                fontWeight: 700,
                marginBottom: '40px',
              }}
            >
              {subtitle}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginTop: 'auto',
                fontSize: '32px',
                fontWeight: 800,
                color: primaryColor,
              }}
            >
              <span>Naam</span>
              <span style={{ color: secondaryColor }}>akaran.com</span>
            </div>
          </div>
        </div>
      ),
      {
        width,
        height,
      }
    );
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    console.error('OG generation error:', message);
    return new Response('Failed to generate image', {
      status: 500,
    });
  }
}
