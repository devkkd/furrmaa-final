"use client";
import React, { useState, useEffect } from 'react';
import Container from '@/components/Container';
import { IoChevronDown } from 'react-icons/io5';
import WhyChooseFurrmaa from '@/components/WhyChooseFurrmaa';
import { fetchFaqs } from '@/lib/api';
import LogoLoader from '@/components/LogoLoader';

const FaqPage = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchFaqs()
      .then((list) => setFaqs((list || []).map((f) => ({ q: f.question, a: f.answer }))))
      .catch(() => setFaqs([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="w-full bg-white py-12 md:py-12">
       <title>Furrmaa FAQs - Orders, Refunds, Vets & App Help</title>
      <meta
        name="description"
        content="Answers to common questions about orders, refunds, bookings and the Furrmaa app."
      />
      <link rel="canonical" href="https://www.furrmaa.com//faqs" />
      <Container>
        <div className="max-w-7xl mx-auto px-6 md:px-9">
          
          {/* Centered Top Heading */}
          <div className="mb-16">
            <h2 className="text-4xl font-extrabold text-black tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          {/* Full Width Question List */}
          {loading ? (
            <LogoLoader />
          ) : faqs.length === 0 ? (
            <div className="py-12 text-center text-gray-500">No FAQs found.</div>
          ) : (
            <div className="space-y-4">
              {faqs.map((item, index) => (
              <div
                key={index}
                className="border-b border-gray-100 pb-6 pt-2"
              >
                <button
                  onClick={() =>
                    setActiveIndex(activeIndex === index ? -1 : index)
                  }
                  className="w-full flex justify-between items-center text-left group"
                >
                  <h4 className="text-base md:text-lg font-bold text-black group-hover:text-gray-700 transition-colors">
                    {item.q}
                  </h4>

                  <span
                    className={`ml-4 w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-all duration-300 ${
                      activeIndex === index ? "rotate-180 bg-gray-200 text-black" : ""
                    }`}
                  >
                    <IoChevronDown className="text-xl" />
                  </span>
                </button>

                {/* Smooth Expandable Answer */}
                <div 
                  className={`overflow-hidden transition-all duration-300 ${
                    activeIndex === index ? "max-h-40 mt-4 opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <p className="text-gray-800 text-[15px] md:text-base leading-relaxed max-w-5xl">
                    {item.a}
                  </p>
                </div>
              </div>
              ))}
            </div>
          )}
        </div>
      </Container>
      <WhyChooseFurrmaa/>
    </section>
  );
};

export default FaqPage;