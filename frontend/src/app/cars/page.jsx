import VehicleListing from '@/components/VehicleListing';

export default function CarsPage() {
  return <VehicleListing title="Cars for Rent" defaultType="car" hideTypeFilter={true} />;
}
