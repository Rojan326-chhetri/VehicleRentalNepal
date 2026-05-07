'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { FiPlus, FiTruck, FiClock, FiCheckCircle, FiXCircle, FiEdit2 } from 'react-icons/fi';
import api from '@/lib/api';
import { SkeletonCard } from '@/components/Skeleton';

export default function MyVehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/vehicles/user/my-vehicles')
      .then((res) => setVehicles(res.data.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const getStatusConfig = (status) => {
    switch (status) {
      case 'approved':
        return { icon: FiCheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10', label: 'Approved & Live' };
      case 'pending_verification':
        return { icon: FiClock, color: 'text-yellow-400', bg: 'bg-yellow-500/10', label: 'Pending Review' };
      case 'under_review':
        return { icon: FiEdit2, color: 'text-blue-400', bg: 'bg-blue-500/10', label: 'Under Review' };
      case 'rejected':
        return { icon: FiXCircle, color: 'text-red-400', bg: 'bg-red-500/10', label: 'Rejected' };
      default:
        return { icon: FiClock, color: 'text-white/60', bg: 'bg-white/10', label: status };
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white/[0.02] border border-white/5 rounded-2xl p-6">
        <div>
          <h1 className="text-2xl font-bold">My Vehicles</h1>
          <p className="text-white/60 text-sm mt-1">Manage your personal vehicles listed on the platform.</p>
        </div>
        <Link href="/profile/vehicles/new" className="btn-primary flex items-center gap-2 px-5 py-2.5">
          <FiPlus />
          <span>List Vehicle</span>
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonCard count={3} />
        </div>
      ) : vehicles.length === 0 ? (
        <div className="text-center py-20 bg-white/[0.02] border border-white/5 rounded-2xl">
          <FiTruck size={48} className="mx-auto text-white/20 mb-4" />
          <h2 className="text-xl font-medium mb-2">No Vehicles Listed</h2>
          <p className="text-white/60 mb-6">You haven't listed any of your vehicles for rent yet.</p>
          <Link href="/profile/vehicles/new" className="btn-secondary inline-flex">
            List Your First Vehicle
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((vehicle) => {
            const statusConfig = getStatusConfig(vehicle.verificationStatus);
            const StatusIcon = statusConfig.icon;

            return (
              <motion.div
                key={vehicle._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-2xl overflow-hidden flex flex-col group border border-white/5"
              >
                <div className="h-48 bg-white/5 relative overflow-hidden">
                  {vehicle.images?.[0] ? (
                    <img 
                      src={vehicle.images[0]} 
                      alt={vehicle.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FiTruck size={40} className="text-white/20" />
                    </div>
                  )}
                  <div className={`absolute top-3 right-3 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md border border-white/10 ${statusConfig.bg} ${statusConfig.color}`}>
                    <StatusIcon size={14} />
                    {statusConfig.label}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg leading-tight">{vehicle.name}</h3>
                    <p className="font-semibold text-blue-400">Rs. {vehicle.pricePerDay}<span className="text-xs text-white/50 font-normal">/day</span></p>
                  </div>
                  
                  <div className="flex gap-2 mb-4 mt-auto pt-4">
                    <span className="px-2 py-1 rounded bg-white/5 text-[10px] uppercase text-white/60 tracking-wider">
                      {vehicle.type}
                    </span>
                    <span className="px-2 py-1 rounded bg-white/5 text-[10px] uppercase text-white/60 tracking-wider">
                      {vehicle.year}
                    </span>
                  </div>

                  {vehicle.verificationStatus === 'rejected' && vehicle.rejectionReason && (
                    <div className="mt-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-300">
                      <strong>Reason:</strong> {vehicle.rejectionReason}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
