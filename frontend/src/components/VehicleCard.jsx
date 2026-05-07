'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiStar, FiUsers, FiSettings } from 'react-icons/fi';
import { BsFuelPump } from 'react-icons/bs';

export default function VehicleCard({ vehicle, index = 0 }) {
  const typeColors = {
    car: 'bg-blue-500/20 text-blue-300',
    bike: 'bg-emerald-500/20 text-emerald-300',
    jeep: 'bg-amber-500/20 text-amber-300',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Link href={`/vehicles/${vehicle._id}`}>
        <div className="glass card-hover group cursor-pointer overflow-hidden">
          {/* Image */}
          <div className="relative h-48 overflow-hidden rounded-t-2xl">
            <img
              src={vehicle.images?.[0] || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600'}
              alt={vehicle.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-nepal-950/80 via-transparent to-transparent" />

            {/* Type badge */}
            <span className={`absolute top-3 left-3 badge ${typeColors[vehicle.type]}`}>
              {vehicle.type.charAt(0).toUpperCase() + vehicle.type.slice(1)}
            </span>

            {/* Rating */}
            {vehicle.rating > 0 && (
              <div className="absolute top-3 right-3 badge bg-black/40 backdrop-blur-sm text-white">
                <FiStar className="mr-1 text-yellow-400" size={12} />
                {vehicle.rating}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-5">
            <h3 className="text-lg font-semibold mb-1 group-hover:text-white transition-colors">
              {vehicle.name}
            </h3>
            <p className="text-sm text-white/40 mb-4">
              {vehicle.brand} · {vehicle.year}
            </p>

            {/* Features row */}
            <div className="flex items-center gap-4 mb-4 text-xs text-white/50">
              <span className="flex items-center gap-1">
                <FiUsers size={13} />
                {vehicle.seats}
              </span>
              <span className="flex items-center gap-1">
                <FiSettings size={13} />
                {vehicle.transmission === 'automatic' ? 'Auto' : 'Manual'}
              </span>
              <span className="flex items-center gap-1">
                <BsFuelPump size={13} />
                {vehicle.fuelType.charAt(0).toUpperCase() + vehicle.fuelType.slice(1)}
              </span>
            </div>

            {/* Price */}
            <div className="flex items-end justify-between pt-3 border-t border-white/5">
              <div>
                <span className="text-2xl font-bold text-white">
                  Rs. {vehicle.pricePerDay?.toLocaleString()}
                </span>
                <span className="text-xs text-white/40 ml-1">/day</span>
              </div>
              <span className="text-xs text-white/40">{vehicle.location}</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
