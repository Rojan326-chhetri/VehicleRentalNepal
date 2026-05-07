import Link from 'next/link';
import { FiMapPin, FiPhone, FiMail } from 'react-icons/fi';
import { FaFacebookF, FaInstagram, FaTwitter } from 'react-icons/fa';
import { IoCarSportSharp } from 'react-icons/io5';

export default function Footer() {
  return (
    <footer className="bg-nepal-900/50 border-t border-white/5 mt-20">
      <div className="section-padding py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-black">
                <IoCarSportSharp size={20} />
              </div>
              <span className="text-lg font-bold">
                Vehicle<span className="text-white/60">Rental</span>
              </span>
            </Link>
            <p className="text-sm text-white/50 leading-relaxed mb-6">
              Nepal&apos;s premier vehicle rental platform. Explore the Himalayas with our reliable fleet of cars, bikes, and jeeps.
            </p>
            <div className="flex gap-3">
              {[FaFacebookF, FaInstagram, FaTwitter].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:border-white/30 transition-all duration-300"
                >
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white/70 mb-4">
              Quick Links
            </h4>
            <div className="space-y-3">
              {[
                { href: '/vehicles', label: 'Browse All Vehicles' },
                { href: '/cars', label: 'Rent a Car' },
                { href: '/bikes', label: 'Rent a Bike' },
                { href: '/jeeps', label: 'Rent a Jeep' },
                { href: '/services', label: 'Repair & Mods' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block text-sm text-white/40 hover:text-white transition-colors duration-300"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white/70 mb-4">
              Services
            </h4>
            <div className="space-y-3">
              {[
                'Self-Drive Rental',
                'Chauffeur Service',
                'Vehicle Repair',
                'Custom Modifications',
                'Airport Transfer',
              ].map((s) => (
                <span key={s} className="block text-sm text-white/40">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white/70 mb-4">
              Contact Us
            </h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <FiMapPin className="mt-0.5 text-white/60 shrink-0" size={16} />
                <span className="text-sm text-white/50">Thamel, Kathmandu, Nepal</span>
              </div>
              <div className="flex items-center gap-3">
                <FiPhone className="text-white/60 shrink-0" size={16} />
                <span className="text-sm text-white/50">+977-1-4123456</span>
              </div>
              <div className="flex items-center gap-3">
                <FiMail className="text-white/60 shrink-0" size={16} />
                <span className="text-sm text-white/50">info@vehiclerentalnepal.com</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/30">
            © {new Date().getFullYear()} Vehicle Rental Nepal. All rights reserved.
          </p>
          <div className="flex gap-6">
            <span className="text-xs text-white/30 hover:text-white/50 cursor-pointer transition-colors">
              Privacy Policy
            </span>
            <span className="text-xs text-white/30 hover:text-white/50 cursor-pointer transition-colors">
              Terms of Service
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
