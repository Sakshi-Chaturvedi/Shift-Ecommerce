import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

axios.defaults.withCredentials = true;
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      await axios.post(`${API_URL}/contact`, formData);
      setStatus('success');
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      setTimeout(() => setStatus('idle'), 5000);
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error.response?.data?.message || 'Something went wrong. Please try again later.'
      );
    }
  };

  return (
    <div className="bg-background text-on-background selection:bg-primary selection:text-white min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow pt-32 pb-24 px-8 md:px-24">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-16 border-b border-outline-variant/20 pb-10">
            <h1 className="font-headline text-5xl md:text-6xl tracking-tight text-on-surface mb-6">Contact Us</h1>
            <p className="font-body text-base text-on-surface-variant max-w-xl leading-relaxed">
              We're here to help. Reach out for support, orders, collaborations, or general inquiries.
              Our team usually responds within 24–48 hours.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">
            {/* Contact Information (Left Column) */}
            <div className="lg:col-span-4 space-y-12">
              <div>
                <h3 className="font-label text-xs tracking-[0.2em] uppercase text-outline mb-4">Support</h3>
                <a href="mailto:support@shift.com" className="font-body text-lg text-on-surface hover:text-primary transition-colors block mb-1">
                  support@shift.com
                </a>
                <p className="font-body text-sm text-on-surface-variant">For order issues and general help</p>
              </div>

              <div>
                <h3 className="font-label text-xs tracking-[0.2em] uppercase text-outline mb-4">Business</h3>
                <a href="mailto:business@shift.com" className="font-body text-lg text-on-surface hover:text-primary transition-colors block mb-1">
                  business@shift.com
                </a>
                <p className="font-body text-sm text-on-surface-variant">For wholesale and collaborations</p>
              </div>

              <div>
                <h3 className="font-label text-xs tracking-[0.2em] uppercase text-outline mb-4">Phone</h3>
                <a href="tel:+919876543210" className="font-body text-lg text-on-surface hover:text-primary transition-colors block mb-1">
                  +91 98765 43210
                </a>
                <p className="font-body text-sm text-on-surface-variant">Customer Support Line</p>
                <a href="tel:+919123456789" className="font-body text-lg text-on-surface hover:text-primary transition-colors block mt-4 mb-1">
                  +91 91234 56789
                </a>
                <p className="font-body text-sm text-on-surface-variant">Business Enquiries</p>
              </div>

              <div>
                <h3 className="font-label text-xs tracking-[0.2em] uppercase text-outline mb-4">Hours</h3>
                <p className="font-body text-base text-on-surface-variant leading-relaxed">
                  Monday – Friday<br />
                  10:00 AM – 6:00 PM (IST)
                </p>
              </div>
            </div>

            {/* Contact Form (Right Column) */}
            <div className="lg:col-span-8 bg-surface-container-low p-8 md:p-12">
              <h2 className="font-headline text-3xl text-on-surface mb-8">Send a Message</h2>
              
              {status === 'success' && (
                <div className="mb-8 p-6 bg-[#E8F5E9] dark:bg-[#1B5E20]/20 border border-[#4CAF50]/30 text-center">
                  <span className="material-symbols-outlined text-[#4CAF50] text-3xl mb-2">check_circle</span>
                  <h3 className="font-headline text-lg text-[#2E7D32] dark:text-[#81C784] mb-1">Message Sent</h3>
                  <p className="font-body text-sm text-[#388E3C] dark:text-[#A5D6A7]">Your message has been sent successfully. We will get back to you soon.</p>
                </div>
              )}

              {status === 'error' && (
                <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-label uppercase tracking-widest text-center">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Name */}
                  <div className="relative group">
                    <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors" htmlFor="name">
                      Full Name *
                    </label>
                    <input
                      className="w-full bg-transparent border-0 border-b border-outline-variant/20 py-3 px-0 focus:ring-0 focus:border-primary transition-all duration-300 placeholder:text-outline/30 font-body outline-none"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Jane Doe"
                      type="text"
                      required
                      disabled={status === 'loading'}
                    />
                  </div>

                  {/* Email */}
                  <div className="relative group">
                    <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors" htmlFor="email">
                      Email Address *
                    </label>
                    <input
                      className="w-full bg-transparent border-0 border-b border-outline-variant/20 py-3 px-0 focus:ring-0 focus:border-primary transition-all duration-300 placeholder:text-outline/30 font-body outline-none"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="jane@example.com"
                      type="email"
                      required
                      disabled={status === 'loading'}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Phone */}
                  <div className="relative group">
                    <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors" htmlFor="phone">
                      Phone Number (Optional)
                    </label>
                    <input
                      className="w-full bg-transparent border-0 border-b border-outline-variant/20 py-3 px-0 focus:ring-0 focus:border-primary transition-all duration-300 placeholder:text-outline/30 font-body outline-none"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91"
                      type="tel"
                      disabled={status === 'loading'}
                    />
                  </div>

                  {/* Subject */}
                  <div className="relative group">
                    <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors" htmlFor="subject">
                      Subject
                    </label>
                    <input
                      className="w-full bg-transparent border-0 border-b border-outline-variant/20 py-3 px-0 focus:ring-0 focus:border-primary transition-all duration-300 placeholder:text-outline/30 font-body outline-none"
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="Order Inquiry, Collaboration, etc."
                      type="text"
                      disabled={status === 'loading'}
                    />
                  </div>
                </div>

                {/* Message */}
                <div className="relative group">
                  <label className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors" htmlFor="message">
                    Message *
                  </label>
                  <textarea
                    className="w-full bg-transparent border-0 border-b border-outline-variant/20 py-3 px-0 focus:ring-0 focus:border-primary transition-all duration-300 placeholder:text-outline/30 font-body outline-none resize-none"
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="How can we help you?"
                    rows="5"
                    required
                    disabled={status === 'loading'}
                  ></textarea>
                </div>

                {/* Submit Button */}
                <div className="pt-6">
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="bg-primary text-on-primary py-5 px-12 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-primary-dim active:scale-[0.98] transition-all duration-300 shadow-[0_20px_40px_rgba(47,51,49,0.06)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 w-full sm:w-auto"
                  >
                    {status === 'loading' ? (
                      <>
                        <span className="material-symbols-outlined animate-spin text-[16px]">refresh</span>
                        Sending...
                      </>
                    ) : (
                      'Send Message'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
