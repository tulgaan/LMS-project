import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="min-h-screen bg-[#f8f9fc] font-sans text-gray-900 -my-6 -mx-4 sm:-m-6 md:-my-10 md:-mx-8">
      <section className="relative w-full py-24 md:py-32 px-6 flex flex-col items-center text-center">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-blue-400/5 blur-[120px] pointer-events-none"></div>

        <div className="max-w-4xl mx-auto relative z-10">
          
          <h1 className="text-4xl md:text-6xl font-black mb-6 tracking-tight leading-tight text-gray-900">
            Цахим <span className="text-blue-600">Сургалтын</span> <br />
            Системд Тавтай Морил
          </h1>
          
          <p className="text-lg md:text-xl text-gray-500 mb-10 max-w-2xl mx-auto font-medium">
            Дэлхийд үнэлэгдэх Монгол мэргэжилтнийг бэлтгэнэ. <br className="hidden md:block" /> 
            Сургалт, үнэлгээний нэгдсэн шийдэл.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              to="/team4/register" 
              className="bg-white border border-gray-200 text-gray-900 px-10 py-4 rounded-2xl font-bold shadow-sm hover:bg-gray-50 transition-all active:scale-95"
            >
              Бүртгүүлэх
            </Link>
            <Link 
              to="/team4/login" 
              className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95"
            >
              Нэвтрэх
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;