'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiArrowRight, FiSearch, FiShield, FiClock, FiMapPin, FiRefreshCw } from 'react-icons/fi';
import { BsCarFront, BsBicycle, BsTruck } from 'react-icons/bs';
import { HiOutlineWrenchScrewdriver, HiOutlineCog6Tooth } from 'react-icons/hi2';
import VehicleCard from '@/components/VehicleCard';
import api from '@/lib/api';

const fadeUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
};

export default function HomePage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch vehicles dynamically — shuffled on each call
  const fetchVehicles = useCallback(() => {
    setLoading(true);
    api
      .get('/vehicles?limit=8')
      .then((res) => {
        // Shuffle the returned vehicles for variety on each refresh
        const shuffled = [...(res.data.data || [])].sort(() => Math.random() - 0.5);
        setVehicles(shuffled.slice(0, 8));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  return (
    <>
      {/* ───── Hero (compact, leads into Choose Your Ride) ───── */}
      <section className="relative pt-16 pb-8 overflow-hidden">
        {/* BG gradient orbs */}
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-white/[0.03] rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-white/[0.02] rounded-full blur-[120px] pointer-events-none" />

        <div className="section-padding relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-white/60 mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Nepal&apos;s #1 Vehicle Rental Platform
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-wrap justify-center gap-4 mb-10"
            >
              <Link href="/vehicles" className="btn-primary flex items-center gap-2 text-base">
                Browse Vehicles <FiArrowRight />
              </Link>
              <Link href="/services" className="btn-outline flex items-center gap-2 text-base">
                Our Services
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex justify-center gap-10"
            >
              {[
                { value: '500+', label: 'Vehicles' },
                { value: '10K+', label: 'Happy Riders' },
                { value: '50+', label: 'Locations' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl lg:text-3xl font-bold text-white">{stat.value}</p>
                  <p className="text-sm text-white/40">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ───── Choose Your Ride ───── */}
      <section className="py-16">
        <div className="section-padding">
          <motion.div {...fadeUp} className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold mb-3">Choose Your Ride</h2>
            <p className="text-white/50 max-w-lg mx-auto">
              We offer a wide range of vehicles to match every journey and budget.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: BsCarFront,
                title: 'Cars',
                desc: 'Sedans and SUVs for city travel and road trips',
                href: '/vehicles?type=car',
                gradient: 'from-blue-500/20 to-blue-600/5',
              },
              {
                icon: BsBicycle,
                title: 'Bikes',
                desc: 'Adventure and sport bikes for mountain passes',
                href: '/vehicles?type=bike',
                gradient: 'from-emerald-500/20 to-emerald-600/5',
              },
              {
                icon: BsTruck,
                title: 'Jeeps',
                desc: 'Rugged 4WD vehicles for off-road terrain',
                href: '/vehicles?type=jeep',
                gradient: 'from-amber-500/20 to-amber-600/5',
              },
            ].map((cat, i) => (
              <motion.div
                key={cat.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                <Link href={cat.href}>
                  <div className={`glass card-hover p-8 bg-gradient-to-br ${cat.gradient} group cursor-pointer`}>
                    <cat.icon className="text-3xl mb-4 text-white/70 group-hover:text-white transition-colors duration-300" />
                    <h3 className="text-xl font-semibold mb-2">{cat.title}</h3>
                    <p className="text-sm text-white/50">{cat.desc}</p>
                    <div className="mt-4 flex items-center gap-1 text-white text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      Explore <FiArrowRight />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Dynamic Vehicles (shuffled on each refresh) ───── */}
      <section className="py-20 bg-nepal-900/30">
        <div className="section-padding">
          <motion.div {...fadeUp} className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-2">Available Vehicles</h2>
              <p className="text-white/50">Fresh picks — refreshes every time you visit</p>
            </div>
            <div className="hidden md:flex items-center gap-3">
              <button
                onClick={fetchVehicles}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white/60 hover:text-white hover:bg-white/10 transition-all disabled:opacity-40"
              >
                <FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                Shuffle
              </button>
              <Link
                href="/vehicles"
                className="flex items-center gap-2 text-white/70 hover:text-white text-sm font-medium transition-colors"
              >
                View All <FiArrowRight />
              </Link>
            </div>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="glass p-4 animate-pulse">
                  <div className="w-full h-44 bg-white/5 rounded-xl mb-4" />
                  <div className="h-5 w-3/4 bg-white/5 rounded-lg mb-2" />
                  <div className="h-4 w-1/2 bg-white/5 rounded-lg" />
                </div>
              ))}
            </div>
          ) : vehicles.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {vehicles.map((v, i) => (
                <VehicleCard key={v._id} vehicle={v} index={i} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-white/30">No vehicles available right now</div>
          )}

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 md:hidden">
            <button
              onClick={fetchVehicles}
              disabled={loading}
              className="btn-outline inline-flex items-center gap-2"
            >
              <FiRefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Shuffle Vehicles
            </button>
            <Link href="/vehicles" className="btn-outline inline-flex items-center gap-2">
              View All Vehicles <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* ───── Services ───── */}
      <section className="py-20">
        <div className="section-padding">
          <motion.div {...fadeUp} className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold mb-3">Beyond Rentals</h2>
            <p className="text-white/50 max-w-lg mx-auto">
              Complete vehicle care — from repairs to custom modifications
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {[
              {
                icon: HiOutlineWrenchScrewdriver,
                title: 'Vehicle Repair',
                desc: 'Expert mechanics for all types of vehicle repairs. Fast turnaround with transparent pricing.',
                color: 'text-blue-400',
                bg: 'from-blue-500/10',
              },
              {
                icon: HiOutlineCog6Tooth,
                title: 'Custom Modifications',
                desc: 'Upgrade your ride with custom modifications. Performance tuning, body kits, and more.',
                color: 'text-purple-400',
                bg: 'from-purple-500/10',
              },
            ].map((svc, i) => (
              <motion.div
                key={svc.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                <Link href="/services">
                  <div className={`glass card-hover p-8 bg-gradient-to-br ${svc.bg} to-transparent group cursor-pointer`}>
                    <svc.icon className={`text-3xl mb-4 ${svc.color}`} />
                    <h3 className="text-xl font-semibold mb-2">{svc.title}</h3>
                    <p className="text-sm text-white/50 leading-relaxed">{svc.desc}</p>
                    <div className="mt-5 flex items-center gap-1 text-white text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      Learn More <FiArrowRight />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── How It Works ───── */}
      <section className="py-20 bg-nepal-900/30">
        <div className="section-padding">
          <motion.div {...fadeUp} className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold mb-3">How It Works</h2>
            <p className="text-white/50">Rent a vehicle in 3 simple steps</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { icon: FiSearch, step: '01', title: 'Find', desc: 'Browse and filter from our fleet of vehicles' },
              { icon: FiClock, step: '02', title: 'Book', desc: 'Select your dates and confirm your booking' },
              { icon: FiMapPin, step: '03', title: 'Ride', desc: 'Pick up your vehicle and start your journey' },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="text-center"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <item.icon className="text-white/70" size={24} />
                </div>
                <span className="text-xs font-bold text-white/30 tracking-widest">{item.step}</span>
                <h3 className="text-xl font-semibold mt-1 mb-2">{item.title}</h3>
                <p className="text-sm text-white/50">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Why Choose Us ───── */}
      <section className="py-20">
        <div className="section-padding">
          <motion.div {...fadeUp} className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-bold mb-3">Why Vehicle Rental Nepal</h2>
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: FiShield, label: 'Fully Insured', desc: 'Comprehensive insurance on all vehicles' },
              { icon: FiClock, label: '24/7 Support', desc: 'Round the clock customer support' },
              { icon: FiMapPin, label: 'Flexible Pickup', desc: 'Multiple pickup locations across Nepal' },
              { icon: FiSearch, label: 'Best Prices', desc: 'Competitive rates with no hidden fees' },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="text-center p-6"
              >
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-white/5 flex items-center justify-center">
                  <item.icon className="text-white/70" size={20} />
                </div>
                <h4 className="font-semibold text-sm mb-1">{item.label}</h4>
                <p className="text-xs text-white/40">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── CTA ───── */}
      <section className="py-20">
        <div className="section-padding">
          <motion.div
            {...fadeUp}
            className="glass-strong bg-gradient-to-r from-white/5 to-white/[0.02] p-10 md:p-16 text-center"
          >
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Ready for Your Next Adventure?</h2>
            <p className="text-white/50 max-w-lg mx-auto mb-8">
              Join thousands of happy travelers exploring Nepal with our premium vehicles.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/vehicles" className="btn-primary flex items-center gap-2 text-base">
                Browse Vehicles <FiArrowRight />
              </Link>
              <Link href="/signup" className="btn-outline flex items-center gap-2 text-base">
                Create Free Account
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

