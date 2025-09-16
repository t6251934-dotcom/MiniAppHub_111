import { useState, useEffect } from "react";

const carouselSlides = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
    title: "به پرشین مینی‌اپ سنتر خوش آمدید",
    subtitle: "بزرگترین مرکز اپلیکیشن‌های تلگرام فارسی",
    ctaText: "شروع کنید",
    gradient: "from-primary/80 to-accent/80",
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
    title: "کسب درآمد با توکن $PERSIAN",
    subtitle: "فعالیت کنید، پاداش بگیرید",
    ctaText: "شروع کسب درآمد",
    gradient: "from-accent/80 to-primary/80",
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1556155092-490a1ba16284?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
    title: "توسعه‌دهندگان برتر",
    subtitle: "اپ خود را منتشر کنید و درآمد کسب کنید",
    ctaText: "ثبت نام توسعه‌دهنده",
    gradient: "from-green-600/80 to-primary/80",
  },
];

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
  };

  const previousSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length);
  };

  return (
    <div className="relative h-48 rounded-xl overflow-hidden">
      <div 
        className="flex transition-transform duration-500 ease-in-out h-full"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {carouselSlides.map((slide) => (
          <div key={slide.id} className="min-w-full flex-shrink-0 relative">
            <img 
              src={slide.image} 
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            <div className={`absolute inset-0 bg-gradient-to-r ${slide.gradient}`}></div>
            <div className="absolute inset-0 flex items-center justify-center text-center">
              <div className="text-white px-4">
                <h2 className="text-xl md:text-2xl font-bold mb-2" data-testid={`slide-title-${slide.id}`}>
                  {slide.title}
                </h2>
                <p className="text-sm md:text-base mb-4 opacity-90" data-testid={`slide-subtitle-${slide.id}`}>
                  {slide.subtitle}
                </p>
                <button 
                  className="persian-gradient px-6 py-2 rounded-lg font-semibold hover:scale-105 transition-transform"
                  data-testid={`slide-cta-${slide.id}`}
                >
                  {slide.ctaText}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Navigation Arrows */}
      <button 
        onClick={previousSlide}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center hover:bg-black/70 transition-colors"
        data-testid="carousel-previous"
      >
        <i className="fas fa-chevron-left text-white"></i>
      </button>
      <button 
        onClick={nextSlide}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center hover:bg-black/70 transition-colors"
        data-testid="carousel-next"
      >
        <i className="fas fa-chevron-right text-white"></i>
      </button>
      
      {/* Indicators */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
        {carouselSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-colors ${
              index === currentSlide ? 'bg-white' : 'bg-white/50'
            }`}
            data-testid={`carousel-indicator-${index}`}
          />
        ))}
      </div>
    </div>
  );
}
