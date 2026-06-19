// src/app/aboutus/page.tsx
import { Metadata } from "next";
import AboutPosts from "./_components/about-posts";
import ContactSection from "./_components/contact-section";


export const metadata: Metadata = {
  title: "啟發裝飾工程｜關於我們",
  description: "認識啟發裝飾工程的專業團隊！",
};

export default function AboutPage() {
  return (
    <main className="w-full">
      {/* Hero Section */}
      <section className="relative w-full mt-[64px] md:mt-[80px]">
        <div className="relative h-[200px] md:h-[300px] w-full overflow-hidden">
          <img
            src="/image/about.jpg"
            className="w-full h-full object-cover blur-[2px] scale-105"
            alt="About Background"
          />
          <div className="absolute inset-0 bg-black/30" />
          <div className="absolute inset-0 flex items-center justify-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white tracking-widest shadow-sm">
              關於我們
            </h1>
          </div>
        </div>
      </section>

      {/* 多篇文章區塊 */}
      <AboutPosts />

      {/* 公司聯絡資訊區塊 */}
      <ContactSection />
    </main>
  );
}
