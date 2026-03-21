// src/app/aboutus/page.tsx
import { Metadata } from 'next';
import CompanyInfo from '@/components/CompanyInfo';

// 1. 設定 SEO Metadata
export const metadata: Metadata = {
  title: '啟發裝飾工程｜關於我們 – 可靠的裝修合作夥伴，超過40年專業經驗',
  description: '認識啟發裝飾工程的專業團隊！我們深耕本地裝修業界超過40年，始終秉持「以誠待客，以質為先」的理念，已成功為上千家庭實現理想家居。',
};

// 2. 頁面主體
const AboutPage = () => {
    return (
        <main className="w-full">
            {/* Hero Section */}
            <section className="relative w-full mt-[64px] md:mt-[80px]"> 
                <div className="relative h-[200px] md:h-[300px] w-full overflow-hidden">
                    {/* 背景圖 */}
                    <img 
                        src="/image/about.jpg"  // 👈 直接寫 public 下的路徑 (不包含 public)
                        className="w-full h-full object-cover blur-[2px] scale-105" 
                        alt="About Background" 
                    />
                    {/* 黑色遮罩 */}
                    <div className="absolute inset-0 bg-black/30"></div>
                    
                    {/* 文字標題 */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <h1 className="text-4xl md:text-5xl font-bold text-white tracking-widest shadow-sm">
                            關於我們
                        </h1>
                    </div>
                </div>
            </section>

            {/* 公司詳細資訊 (Client Component) */}
            <CompanyInfo />
        </main>
    );
}

export default AboutPage;
